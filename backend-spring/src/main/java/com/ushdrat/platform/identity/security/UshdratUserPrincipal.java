package com.ushdrat.platform.identity.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.io.Serializable;
import java.util.Collection;
import java.util.Set;

public record UshdratUserPrincipal(
        Long userId,
        String email,
        String username,
        String passwordHash,
        boolean active,
        Set<GrantedAuthority> authorities,
        Set<Long> organisationIds,
        Set<Long> teamIds
) implements UserDetails, Serializable {

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email != null ? email : username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return active;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getOrgUnitId() {
        return (organisationIds != null && !organisationIds.isEmpty()) ? organisationIds.iterator().next() : null;
    }

    public boolean isSuperAdmin() {
        return authorities != null && authorities.stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()) || "ROLE_SUPER_ADMIN".equalsIgnoreCase(a.getAuthority()));
    }
}

