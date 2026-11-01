package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;

public record ChangePasswordDto(
        @NotBlank @JsonProperty("oldPassword") @JsonAlias("old_password") String oldPassword,
        @NotBlank @JsonProperty("newPassword") @JsonAlias("new_password") String newPassword
) {}

