package com.ushdrat.platform.identity.security;

import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.domain.UserTokenEntity;
import com.ushdrat.platform.identity.repository.*;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.context.SecurityContextHolder;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UnifiedAuthenticationFilterTest {

    private UserTokenRepository userTokenRepository;
    private UserRepository userRepository;
    private UserRoleRepository userRoleRepository;
    private RoleRepository roleRepository;
    private AppOrganisationUserRepository orgUserRepository;
    private TeamUserRepository teamUserRepository;
    private UnifiedAuthenticationFilter filter;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        userTokenRepository = Mockito.mock(UserTokenRepository.class);
        userRepository = Mockito.mock(UserRepository.class);
        userRoleRepository = Mockito.mock(UserRoleRepository.class);
        roleRepository = Mockito.mock(RoleRepository.class);
        orgUserRepository = Mockito.mock(AppOrganisationUserRepository.class);
        teamUserRepository = Mockito.mock(TeamUserRepository.class);

        filter = new UnifiedAuthenticationFilter(
                userTokenRepository,
                userRepository,
                userRoleRepository,
                roleRepository,
                orgUserRepository,
                teamUserRepository
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Valid Bearer token sets authenticated UshdratUserPrincipal in SecurityContext")
    void validBearerTokenAuthenticates() throws ServletException, IOException {
        String tokenStr = "valid-token-12345";
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + tokenStr);
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = Mockito.mock(FilterChain.class);

        UserTokenEntity tokenEntity = new UserTokenEntity(2L, tokenStr, "Personal Token", LocalDateTime.now().plusHours(12));
        when(userTokenRepository.findByToken(tokenStr)).thenReturn(Optional.of(tokenEntity));

        UserEntity user = new UserEntity("alice@ushdrat.org", "alice", "hash", "Alice", "Smith");
        user.setId(2L);
        user.setLocked(false);
        when(userRepository.findById(2L)).thenReturn(Optional.of(user));
        when(userRoleRepository.findByUserId(2L)).thenReturn(Collections.emptyList());
        when(orgUserRepository.findByUserId(2L)).thenReturn(Collections.emptyList());
        when(teamUserRepository.findByUserId(2L)).thenReturn(Collections.emptyList());

        filter.doFilter(request, response, filterChain);

        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
        assertEquals("alice@ushdrat.org", SecurityContextHolder.getContext().getAuthentication().getName());
        verify(filterChain).doFilter(request, response);
    }

    @Test
    @DisplayName("Expired Bearer token is rejected and context remains unauthenticated")
    void expiredBearerTokenRejected() throws ServletException, IOException {
        String tokenStr = "expired-token-999";
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + tokenStr);
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = Mockito.mock(FilterChain.class);

        UserTokenEntity expiredToken = new UserTokenEntity(2L, tokenStr, "Old Token", LocalDateTime.now().minusMinutes(5));
        when(userTokenRepository.findByToken(tokenStr)).thenReturn(Optional.of(expiredToken));

        filter.doFilter(request, response, filterChain);

        assertNull(SecurityContextHolder.getContext().getAuthentication());
        verify(filterChain).doFilter(request, response);
    }

    @Test
    @DisplayName("Session cookie fallback authenticates when Authorization header is absent")
    void sessionFallbackAuthenticates() throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("user_id", 3L);
        request.setSession(session);
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = Mockito.mock(FilterChain.class);

        UserEntity user = new UserEntity("bob@ushdrat.org", "bob", "hash", "Bob", "Jones");
        user.setId(3L);
        user.setLocked(false);
        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(userRoleRepository.findByUserId(3L)).thenReturn(Collections.emptyList());
        when(orgUserRepository.findByUserId(3L)).thenReturn(Collections.emptyList());
        when(teamUserRepository.findByUserId(3L)).thenReturn(Collections.emptyList());

        filter.doFilter(request, response, filterChain);

        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
        assertEquals("bob@ushdrat.org", SecurityContextHolder.getContext().getAuthentication().getName());
        verify(filterChain).doFilter(request, response);
    }
}
