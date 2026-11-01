package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.*;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDto> login(@Valid @RequestBody LoginRequestDto req, HttpServletRequest request) {
        LoginResponseDto response = authService.login(req);
        HttpSession session = request.getSession(true);
        session.setAttribute("USER_ID", response.user().id());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/signUp")
    public ResponseEntity<ApiResponseDto> signUp(@Valid @RequestBody SignUpRequestDto req) {
        return ResponseEntity.ok(authService.signUp(req));
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.ok("Logged out successfully");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponseDto> forgotPassword(@Valid @RequestBody ForgotPasswordDto dto) {
        return ResponseEntity.ok(authService.forgotPassword(dto));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponseDto> resetPassword(@Valid @RequestBody ResetPasswordDto dto) {
        return ResponseEntity.ok(authService.resetPassword(dto));
    }

    @PostMapping("/update-profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody UpdateProfileDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        UserDto updated = authService.updateProfile(principal.userId(), dto);
        return ResponseEntity.ok(Map.of("message", "Profile updated successfully", "data", updated));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponseDto> changePassword(
            @Valid @RequestBody ChangePasswordDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authService.changePassword(principal.userId(), dto));
    }

    @GetMapping("/api/app-info")
    public ResponseEntity<Map<String, String>> getAppInfo() {
        return ResponseEntity.ok(Map.of(
                "name", "USHDRAT Health Data Platform",
                "version", "2.0.0-spring",
                "description", "Unified State Health Data Repository and Analytics Tool (Spring Boot + Angular 22)"
        ));
    }
}

