package com.ushdrat.platform.identity.dto;

public record LoginResponseDto(
        String token,
        UserDto user
) {}

