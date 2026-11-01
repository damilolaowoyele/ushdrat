package com.ushdrat.platform.identity.service;

import com.ushdrat.platform.identity.domain.UserTokenEntity;
import com.ushdrat.platform.identity.dto.CreateUserTokenRequestDto;
import com.ushdrat.platform.identity.dto.UserTokenDto;
import com.ushdrat.platform.identity.repository.UserTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.List;

@Service
public class UserTokenService {

    private final UserTokenRepository userTokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    public UserTokenService(UserTokenRepository userTokenRepository) {
        this.userTokenRepository = userTokenRepository;
    }

    public List<UserTokenDto> listUserTokens(Long userId) {
        return userTokenRepository.findByUserId(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public UserTokenDto createToken(Long userId, CreateUserTokenRequestDto req) {
        if (userTokenRepository.existsByUserIdAndName(userId, req.name())) {
            throw new IllegalArgumentException("A token with name '" + req.name() + "' already exists");
        }

        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);
        String token = HexFormat.of().formatHex(tokenBytes);

        LocalDateTime expiresAt = LocalDateTime.now().plus(30, ChronoUnit.DAYS);
        UserTokenEntity entity = new UserTokenEntity(userId, token, req.name(), expiresAt);
        UserTokenEntity saved = userTokenRepository.save(entity);

        return toDto(saved);
    }

    @Transactional
    public void deleteToken(Long userId, Long tokenId) {
        userTokenRepository.deleteByUserIdAndId(userId, tokenId);
    }

    private UserTokenDto toDto(UserTokenEntity entity) {
        return new UserTokenDto(
                entity.getId(),
                entity.getUserId(),
                entity.getToken(),
                entity.getName(),
                entity.getExpiresAt() != null ? entity.getExpiresAt().toString() : null,
                entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null
        );
    }
}

