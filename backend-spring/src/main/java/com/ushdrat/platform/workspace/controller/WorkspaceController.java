package com.ushdrat.platform.workspace.controller;

import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.workspace.dto.WorkspaceSummaryResponseDto;
import com.ushdrat.platform.workspace.service.WorkspaceSummaryAggregator;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/workspaces")
public class WorkspaceController {

    private final WorkspaceSummaryAggregator summaryAggregator;

    public WorkspaceController(WorkspaceSummaryAggregator summaryAggregator) {
        this.summaryAggregator = summaryAggregator;
    }

    @GetMapping
    public ResponseEntity<WorkspaceSummaryResponseDto> getSummary(@AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long userId = (principal != null) ? principal.userId() : null;
        return ResponseEntity.ok(summaryAggregator.getSummary(userId));
    }
}

