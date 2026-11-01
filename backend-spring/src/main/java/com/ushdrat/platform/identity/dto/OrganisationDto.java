package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record OrganisationDto(
        Long id,
        String name,
        String description,
        @JsonProperty("isActive") @JsonAlias("is_active") Boolean isActive,
        @JsonProperty("createdAt") @JsonAlias("created_at") String createdAt
) {}

