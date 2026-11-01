package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record UserShareDto(
        Long id,
        @JsonProperty("itemId") @JsonAlias("item_id") Long itemId,
        @JsonProperty("itemType") @JsonAlias("item_type") String itemType,
        @JsonProperty("userId") @JsonAlias("user_id") Long userId,
        Integer role,
        @JsonProperty("userEmail") @JsonAlias("user_email") String userEmail,
        @JsonProperty("userName") @JsonAlias("user_name") String userName
) {}

