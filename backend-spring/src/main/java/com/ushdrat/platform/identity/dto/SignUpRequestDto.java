package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SignUpRequestDto(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 4) String password,
        String username,
        @JsonProperty("firstName") @JsonAlias("first_name") String firstName,
        @JsonProperty("lastName") @JsonAlias("last_name") String lastName
) {}

