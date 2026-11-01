package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record UserDto(
        Long id,
        String email,
        String username,
        @JsonProperty("firstName") @JsonAlias("first_name") String firstName,
        @JsonProperty("lastName") @JsonAlias("last_name") String lastName,
        @JsonProperty("userRole") @JsonAlias("user_role") Integer userRole,
        @JsonProperty("customRole") @JsonAlias("custom_role") Integer customRole,
        @JsonProperty("organisationId") @JsonAlias("organisation_id") Long organisationId,
        @JsonProperty("isActive") @JsonAlias("is_active") Boolean isActive
) {}

