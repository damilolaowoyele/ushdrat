package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.CreateUserTokenRequestDto;
import com.ushdrat.platform.identity.dto.UserTokenDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.UserTokenService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/user_tokens")
public class UserTokenController {

    private final UserTokenService userTokenService;

    public UserTokenController(UserTokenService userTokenService) {
        this.userTokenService = userTokenService;
    }

    @GetMapping
    public ResponseEntity<List<UserTokenDto>> listTokens(@AuthenticationPrincipal UshdratUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(userTokenService.listUserTokens(principal.userId()));
    }

    @PostMapping
    public ResponseEntity<UserTokenDto> createToken(
            @Valid @RequestBody CreateUserTokenRequestDto req,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(userTokenService.createToken(principal.userId(), req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteToken(
            @PathVariable Long id,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        userTokenService.deleteToken(principal.userId(), id);
        return ResponseEntity.noContent().build();
    }
}

