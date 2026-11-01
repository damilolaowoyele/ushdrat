package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record ShareResponseDto(
        @JsonProperty("users_share") @JsonAlias({"user_shares", "userShares", "usersShare"}) List<UserShareDto> usersShare,
        @JsonProperty("teams_share") @JsonAlias({"team_shares", "teamShares", "teamsShare"}) List<TeamShareDto> teamsShare
) {}
