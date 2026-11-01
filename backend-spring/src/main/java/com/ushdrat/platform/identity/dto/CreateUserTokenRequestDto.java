package com.ushdrat.platform.identity.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateUserTokenRequestDto(
        @NotBlank String name
) {}

