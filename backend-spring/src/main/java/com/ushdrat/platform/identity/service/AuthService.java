package com.ushdrat.platform.identity.service;

import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.domain.*;
import com.ushdrat.platform.identity.dto.*;
import com.ushdrat.platform.identity.repository.*;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final OrganisationRepository organisationRepository;
    private final AppOrganisationUserRepository orgUserRepository;
    private final UserTokenRepository userTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecretKey jwtSecretKey;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserRoleRepository userRoleRepository,
            OrganisationRepository organisationRepository,
            AppOrganisationUserRepository orgUserRepository,
            UserTokenRepository userTokenRepository,
            PasswordEncoder passwordEncoder,
            @Value("${security.encryption.secret-key}") String secretKeyStr) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
        this.organisationRepository = organisationRepository;
        this.orgUserRepository = orgUserRepository;
        this.userTokenRepository = userTokenRepository;
        this.passwordEncoder = passwordEncoder;

        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] keyBytes = sha.digest(secretKeyStr.getBytes(StandardCharsets.UTF_8));
            this.jwtSecretKey = Keys.hmacShaKeyFor(keyBytes);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize JWT key", e);
        }
    }

    @Transactional
    public LoginResponseDto login(LoginRequestDto req) {
        UserEntity user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (user.isLocked()) {
            throw new BadCredentialsException("User account is locked");
        }

        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        // Generate 64-char hex token
        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        String token = HexFormat.of().formatHex(tokenBytes);

        LocalDateTime expiresAt = LocalDateTime.now().plus(30, ChronoUnit.DAYS);
        UserTokenEntity tokenEntity = new UserTokenEntity(user.getId(), token, "Session Login Token", expiresAt);
        userTokenRepository.save(tokenEntity);

        UserDto userDto = toUserDto(user);
        return new LoginResponseDto(token, userDto);
    }

    @Transactional
    public ApiResponseDto signUp(SignUpRequestDto req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new IllegalArgumentException("Email already registered: " + req.email());
        }

        String username = (req.username() != null && !req.username().isBlank())
                ? req.username()
                : req.email().split("@")[0];

        String encodedPassword = passwordEncoder.encode(req.password());
        UserEntity user = new UserEntity(req.email(), username, encodedPassword, req.firstName(), req.lastName());
        UserEntity savedUser = userRepository.save(user);

        // Assign standard 'user' role
        roleRepository.findByName("user").ifPresent(role -> {
            userRoleRepository.save(new UserRoleEntity(savedUser.getId(), role.getId()));
        });

        // Associate with default Organisation if available
        organisationRepository.findByName("Health Commission").ifPresent(org -> {
            orgUserRepository.save(new AppOrganisationUserEntity(org.getId(), savedUser.getId()));
        });

        return new ApiResponseDto("User registered successfully");
    }

    @Transactional
    public UserDto updateProfile(Long userId, UpdateProfileDto dto) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (dto.firstName() != null) user.setFirstName(dto.firstName());
        if (dto.lastName() != null) user.setLastName(dto.lastName());
        if (dto.username() != null && !dto.username().isBlank()) user.setUsername(dto.username());
        if (dto.email() != null && !dto.email().isBlank() && !dto.email().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(dto.email())) {
                throw new IllegalArgumentException("Email already in use: " + dto.email());
            }
            user.setEmail(dto.email());
        }
        user.setUpdatedAt(LocalDateTime.now());
        UserEntity saved = userRepository.save(user);
        return toUserDto(saved);
    }

    @Transactional
    public ApiResponseDto changePassword(Long userId, ChangePasswordDto dto) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (!passwordEncoder.matches(dto.oldPassword(), user.getPassword())) {
            throw new BadCredentialsException("Incorrect current password");
        }

        user.setPassword(passwordEncoder.encode(dto.newPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        return new ApiResponseDto("Password updated successfully");
    }

    public ApiResponseDto forgotPassword(ForgotPasswordDto dto) {
        Optional<UserEntity> userOpt = userRepository.findByEmail(dto.email());
        if (userOpt.isPresent()) {
            UserEntity user = userOpt.get();
            // Generate 1-hour reset token
            String resetToken = Jwts.builder()
                    .subject(user.getEmail())
                    .claim("userId", user.getId())
                    .issuedAt(Date.from(Instant.now()))
                    .expiration(Date.from(Instant.now().plus(1, ChronoUnit.HOURS)))
                    .signWith(jwtSecretKey)
                    .compact();

            // In production, an email with the link is dispatched. Log token for verification.
            log.info("Password reset token generated for user [{}]: {}", user.getEmail(), resetToken);
        }
        return new ApiResponseDto("If the email exists, a password reset link has been dispatched");
    }

    @Transactional
    public ApiResponseDto resetPassword(ResetPasswordDto dto) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(jwtSecretKey)
                    .build()
                    .parseSignedClaims(dto.token())
                    .getPayload();

            String email = claims.getSubject();
            UserEntity user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("User for reset token not found"));

            user.setPassword(passwordEncoder.encode(dto.password()));
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.save(user);

            return new ApiResponseDto("Password reset successfully. You may now log in with your new password.");
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid or expired password reset token", e);
        }
    }

    public UserDto toUserDto(UserEntity user) {
        // Resolve primary role
        Integer userRole = 2; // Default standard user
        List<UserRoleEntity> roles = userRoleRepository.findByUserId(user.getId());
        if (!roles.isEmpty()) {
            userRole = roles.get(0).getRoleId().intValue();
        }

        // Resolve organisation ID
        Long orgId = null;
        List<AppOrganisationUserEntity> orgUsers = orgUserRepository.findByUserId(user.getId());
        if (!orgUsers.isEmpty()) {
            orgId = orgUsers.get(0).getOrganisationId();
        }

        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                userRole,
                null,
                orgId,
                !user.isLocked()
        );
    }
}

