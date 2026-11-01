package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.CreateTeamInviteDto;
import com.ushdrat.platform.identity.dto.TeamUserInviteDto;
import com.ushdrat.platform.identity.service.TeamService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/team_user_invites")
public class TeamInviteController {

    private final TeamService teamService;

    public TeamInviteController(TeamService teamService) {
        this.teamService = teamService;
    }

    @PostMapping
    public ResponseEntity<TeamUserInviteDto> createInvite(@RequestBody CreateTeamInviteDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(teamService.createTeamInvite(dto));
    }
}

