package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.CreateTeamInviteDto;
import com.ushdrat.platform.identity.dto.TeamUserDto;
import com.ushdrat.platform.identity.dto.TeamUserInviteDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.TeamService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class TeamInviteController {

    private final TeamService teamService;

    public TeamInviteController(TeamService teamService) {
        this.teamService = teamService;
    }

    @PostMapping({"/api/v1/team_user_invites", "/api/v1/team_invites"})
    public ResponseEntity<TeamUserInviteDto> createInvite(@RequestBody CreateTeamInviteDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(teamService.createTeamInvite(dto));
    }

    @PostMapping({"/api/v1/team_user_invites/accept", "/api/v1/team_invites/accept", "/api/v1/teams/invites/{code}/accept"})
    public ResponseEntity<TeamUserDto> acceptInvite(
            @PathVariable(name = "code", required = false) String codeParam,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        String token = (codeParam != null && !codeParam.isBlank())
                ? codeParam
                : (body != null ? (body.get("token") != null ? body.get("token") : body.get("invite_code")) : null);
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("Invitation token or invite_code must be provided");
        }
        Long userId = (principal != null) ? principal.userId() : null;
        return ResponseEntity.ok(teamService.acceptTeamInvite(token, userId));
    }
}
