package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateTeamInviteDto(
        @NotNull @JsonProperty("teamId") @JsonAlias("team_id") Long teamId,
        @NotBlank @Email String email,
        @JsonProperty("userRole") @JsonAlias("user_role") Integer userRole
) {}

