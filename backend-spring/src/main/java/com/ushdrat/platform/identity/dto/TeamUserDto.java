package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record TeamUserDto(
        Long id,
        @JsonProperty("teamId") @JsonAlias("team_id") Long teamId,
        @JsonProperty("userId") @JsonAlias("user_id") Long userId,
        @JsonProperty("userRole") @JsonAlias("user_role") Integer userRole,
        @JsonProperty("isActive") @JsonAlias("is_active") Boolean isActive,
        UserDto user,
        @JsonProperty("createdAt") @JsonAlias("created_at") String createdAt,
        @JsonProperty("updatedAt") @JsonAlias("updated_at") String updatedAt
) {}

