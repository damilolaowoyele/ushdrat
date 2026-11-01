package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.dto.TeamDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.TeamService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<TeamDto>> list(BaseQueryRequest query) {
        return ResponseEntity.ok(teamService.listTeams(query.pageable()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TeamDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getTeamById(id));
    }

    @PostMapping
    public ResponseEntity<TeamDto> create(
            @RequestBody TeamDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long currentUserId = (principal != null) ? principal.userId() : 1L;
        return ResponseEntity.status(HttpStatus.CREATED).body(teamService.createTeam(currentUserId, dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeamDto> update(
            @PathVariable Long id,
            @RequestBody TeamDto dto) {
        return ResponseEntity.ok(teamService.updateTeam(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        teamService.deleteTeam(id);
        return ResponseEntity.noContent().build();
    }
}

