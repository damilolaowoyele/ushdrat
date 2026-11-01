package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record UserTokenDto(
        Long id,
        @JsonProperty("userId") @JsonAlias("user_id") Long userId,
        String token,
        String name,
        @JsonProperty("expiresAt") @JsonAlias("expires_at") String expiresAt,
        @JsonProperty("createdAt") @JsonAlias("created_at") String createdAt
) {}

