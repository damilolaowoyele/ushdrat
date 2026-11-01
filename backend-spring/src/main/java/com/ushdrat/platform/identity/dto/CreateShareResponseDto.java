package com.ushdrat.platform.identity.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record CreateShareResponseDto(
        @JsonProperty("share") ShareDetails share
) {
    public record ShareDetails(
            @JsonProperty("users") List<UserShareDto> users,
            @JsonProperty("teams") List<TeamShareDto> teams
    ) {}

    public static CreateShareResponseDto of(List<UserShareDto> users, List<TeamShareDto> teams) {
        return new CreateShareResponseDto(new ShareDetails(users, teams));
    }
}
