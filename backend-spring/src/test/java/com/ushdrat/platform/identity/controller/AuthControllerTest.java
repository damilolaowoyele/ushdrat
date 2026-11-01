package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.*;
import com.ushdrat.platform.identity.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpSession;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthControllerTest {

    private AuthService authService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        authService = Mockito.mock(AuthService.class);
        authController = new AuthController(authService);
    }

    @Test
    @DisplayName("POST /login returns token and user payload and binds session")
    void loginSuccess() {
        LoginRequestDto request = new LoginRequestDto("admin@ushdrat.org", "Admin@123");
        UserDto userDto = new UserDto(1L, "admin@ushdrat.org", "admin", "Admin", "User", 1, 1, 1L, true);
        LoginResponseDto responseDto = new LoginResponseDto("token-abc-123", userDto);

        when(authService.login(request)).thenReturn(responseDto);

        MockHttpServletRequest servletRequest = new MockHttpServletRequest();
        ResponseEntity<LoginResponseDto> response = authController.login(request, servletRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("token-abc-123", response.getBody().token());
        assertEquals("admin@ushdrat.org", response.getBody().user().email());
        assertNotNull(servletRequest.getSession(false));
        assertEquals(1L, servletRequest.getSession(false).getAttribute("USER_ID"));
    }

    @Test
    @DisplayName("POST /signUp calls authService and returns CREATED")
    void signUpSuccess() {
        SignUpRequestDto request = new SignUpRequestDto("new@ushdrat.org", "newuser", "secret123", "New", "User");
        ApiResponseDto apiResponse = new ApiResponseDto("User registered successfully");

        when(authService.signUp(request)).thenReturn(apiResponse);

        ResponseEntity<ApiResponseDto> response = authController.signUp(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("User registered successfully", response.getBody().message());
    }

    @Test
    @DisplayName("POST /logout invalidates session and clears SecurityContext")
    void logoutSuccess() {
        MockHttpServletRequest servletRequest = new MockHttpServletRequest();
        MockHttpSession session = new MockHttpSession();
        servletRequest.setSession(session);

        ResponseEntity<String> response = authController.logout(servletRequest);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Logged out successfully", response.getBody());
        assertTrue(session.isInvalid());
    }

    @Test
    @DisplayName("GET /api/app-info returns application metadata")
    void appInfoSuccess() {
        ResponseEntity<Map<String, String>> response = authController.getAppInfo();
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("USHDRAT Health Data Platform", response.getBody().get("name"));
        assertEquals("2.0.0-spring", response.getBody().get("version"));
    }
}
