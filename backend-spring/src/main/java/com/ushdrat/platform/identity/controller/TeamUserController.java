package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.dto.TeamUserDto;
import com.ushdrat.platform.identity.service.TeamService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/team_users")
public class TeamUserController {

    private final TeamService teamService;

    public TeamUserController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<TeamUserDto>> list(
            @RequestParam(name = "team_id", required = false) Long teamIdParam,
            BaseQueryRequest query) {
        Long teamId = teamIdParam;
        if (teamId == null && query.filters() != null && query.filters().containsKey("team_id")) {
            try {
                teamId = Long.parseLong(query.filters().get("team_id"));
            } catch (NumberFormatException ignored) {}
        }
        return ResponseEntity.ok(teamService.listTeamUsers(teamId));
    }
}

