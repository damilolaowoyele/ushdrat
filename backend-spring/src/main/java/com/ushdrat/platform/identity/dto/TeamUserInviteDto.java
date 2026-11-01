package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record TeamUserInviteDto(
        Long id,
        @JsonProperty("teamId") @JsonAlias("team_id") Long teamId,
        String email,
        @JsonProperty("userRole") @JsonAlias("user_role") Integer userRole,
        @JsonProperty("inviteCode") @JsonAlias("invite_code") String inviteCode,
        String status,
        @JsonProperty("expiresAt") @JsonAlias("expires_at") String expiresAt,
        @JsonProperty("createdAt") @JsonAlias("created_at") String createdAt
) {}

