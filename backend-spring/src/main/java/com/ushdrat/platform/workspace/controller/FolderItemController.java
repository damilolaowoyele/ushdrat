package com.ushdrat.platform.workspace.controller;

import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.workspace.dto.FolderTreeResponseDto;
import com.ushdrat.platform.workspace.service.FolderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/folder_items")
public class FolderItemController {

    private final FolderService folderService;

    public FolderItemController(FolderService folderService) {
        this.folderService = folderService;
    }

    @GetMapping
    public ResponseEntity<FolderTreeResponseDto> getTree(@AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long userId = (principal != null) ? principal.userId() : 1L;
        return ResponseEntity.ok(folderService.getFolderTree(userId));
    }
}

