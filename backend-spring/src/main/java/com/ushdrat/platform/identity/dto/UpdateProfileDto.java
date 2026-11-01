package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record UpdateProfileDto(
        @JsonProperty("firstName") @JsonAlias("first_name") String firstName,
        @JsonProperty("lastName") @JsonAlias("last_name") String lastName,
        String email,
        String username
) {}

