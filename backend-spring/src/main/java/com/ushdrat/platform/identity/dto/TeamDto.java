package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record TeamDto(
        Long id,
        String name,
        String description,
        @JsonProperty("organisationId") @JsonAlias("organisation_id") Long organisationId,
        @JsonProperty("isActive") @JsonAlias("is_active") Boolean isActive,
        @JsonProperty("createdBy") @JsonAlias("created_by") Long createdBy,
        @JsonProperty("createdAt") @JsonAlias("created_at") String createdAt,
        @JsonProperty("updatedAt") @JsonAlias("updated_at") String updatedAt
) {}

