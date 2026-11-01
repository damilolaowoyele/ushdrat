package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record ShareRequestDto(
        @JsonProperty("item_id") @JsonAlias({"itemId"}) Long itemId,
        @JsonProperty("item_type") @JsonAlias({"itemType"}) String itemType,
        @JsonProperty("shared_with_users") @JsonAlias({"user_shares", "userShares", "sharedWithUsers", "users_share"}) List<UserShareDto> sharedWithUsers,
        @JsonProperty("shared_with_teams") @JsonAlias({"team_shares", "teamShares", "sharedWithTeams", "teams_share"}) List<TeamShareDto> sharedWithTeams
) {}
