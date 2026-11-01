package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record TeamShareDto(
        Long id,
        @JsonProperty("itemId") @JsonAlias("item_id") Long itemId,
        @JsonProperty("itemType") @JsonAlias("item_type") String itemType,
        @JsonProperty("teamId") @JsonAlias("team_id") Long teamId,
        Integer role,
        @JsonProperty("teamName") @JsonAlias("team_name") String teamName
) {}

