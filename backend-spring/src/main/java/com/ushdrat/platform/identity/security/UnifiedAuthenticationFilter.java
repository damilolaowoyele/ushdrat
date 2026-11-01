package com.ushdrat.platform.identity.security;

import com.ushdrat.platform.identity.domain.AppOrganisationUserEntity;
import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.domain.UserRoleEntity;
import com.ushdrat.platform.identity.domain.UserTokenEntity;
import com.ushdrat.platform.identity.repository.*;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class UnifiedAuthenticationFilter extends OncePerRequestFilter {

    private final UserTokenRepository userTokenRepository;
    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    private final AppOrganisationUserRepository orgUserRepository;
    private final TeamUserRepository teamUserRepository;

    public UnifiedAuthenticationFilter(
            UserTokenRepository userTokenRepository,
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository,
            AppOrganisationUserRepository orgUserRepository,
            TeamUserRepository teamUserRepository) {
        this.userTokenRepository = userTokenRepository;
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
        this.orgUserRepository = orgUserRepository;
        this.teamUserRepository = teamUserRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            UshdratUserPrincipal principal = resolvePrincipal(request);
            if (principal != null) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        principal.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        filterChain.doFilter(request, response);
    }

    private UshdratUserPrincipal resolvePrincipal(HttpServletRequest request) {
        // Priority 1: Bearer Token in Authorization header
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            if (!token.isBlank() && !token.equalsIgnoreCase("bearerToken")) {
                Optional<UserTokenEntity> tokenOpt = userTokenRepository.findByToken(token);
                if (tokenOpt.isPresent()) {
                    UserTokenEntity userToken = tokenOpt.get();
                    if (userToken.getExpiresAt().isAfter(LocalDateTime.now())) {
                        return buildPrincipalForUserId(userToken.getUserId());
                    }
                }
            }
        }

        // Priority 2: Standard HTTP Session
        HttpSession session = request.getSession(false);
        if (session != null) {
            Object userIdAttr = session.getAttribute("USER_ID");
            if (userIdAttr == null) userIdAttr = session.getAttribute("user_id");
            if (userIdAttr == null) userIdAttr = session.getAttribute("userId");
            if (userIdAttr instanceof Number num) {
                return buildPrincipalForUserId(num.longValue());
            } else if (userIdAttr instanceof String str) {
                try {
                    return buildPrincipalForUserId(Long.parseLong(str));
                } catch (NumberFormatException ignored) {}
            }
        }

        return null;
    }

    public UshdratUserPrincipal buildPrincipalForUserId(Long userId) {
        Optional<UserEntity> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return null;
        }

        UserEntity user = userOpt.get();
        if (user.isLocked()) {
            return null;
        }

        // Resolve Authorities (Roles)
        List<UserRoleEntity> userRoles = userRoleRepository.findByUserId(userId);
        Set<GrantedAuthority> authorities = new HashSet<>();
        for (UserRoleEntity ur : userRoles) {
            roleRepository.findById(ur.getRoleId()).ifPresent(role -> {
                String roleName = role.getName().toUpperCase();
                if (!roleName.startsWith("ROLE_")) {
                    roleName = "ROLE_" + roleName;
                }
                authorities.add(new SimpleGrantedAuthority(roleName));
            });
        }
        if (authorities.isEmpty()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
        }

        // Resolve Organisations
        Set<Long> orgIds = orgUserRepository.findByUserId(userId).stream()
                .filter(ou -> Boolean.TRUE.equals(ou.getIsActive()))
                .map(AppOrganisationUserEntity::getOrganisationId)
                .collect(Collectors.toSet());

        // Resolve Teams
        Set<Long> teamIds = teamUserRepository.findByUserId(userId).stream()
                .filter(tu -> Boolean.TRUE.equals(tu.getIsActive()))
                .map(tu -> tu.getTeamId())
                .collect(Collectors.toSet());

        return new UshdratUserPrincipal(
                user.getId(),
                user.getEmail(),
                user.getUsername(),
                user.getPassword(),
                !user.isLocked(),
                authorities,
                orgIds,
                teamIds
        );
    }
}
