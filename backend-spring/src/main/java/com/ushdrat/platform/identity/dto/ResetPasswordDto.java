package com.ushdrat.platform.identity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordDto(
        @NotBlank String token,
        @NotBlank @Size(min = 4) String password
) {}

