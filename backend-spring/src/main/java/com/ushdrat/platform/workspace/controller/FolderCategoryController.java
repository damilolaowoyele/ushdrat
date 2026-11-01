package com.ushdrat.platform.workspace.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.workspace.dto.FolderCategoryDto;
import com.ushdrat.platform.workspace.service.FolderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/folder_categories")
public class FolderCategoryController {

    private final FolderService folderService;

    public FolderCategoryController(FolderService folderService) {
        this.folderService = folderService;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<FolderCategoryDto>> list(
            BaseQueryRequest query,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long userId = (principal != null) ? principal.userId() : null;
        return ResponseEntity.ok(folderService.listFolderCategories(userId, query.pageable()));
    }

    @PostMapping
    public ResponseEntity<FolderCategoryDto> create(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long userId = (principal != null) ? principal.userId() : 1L;
        String name = (body != null && body.containsKey("name")) ? String.valueOf(body.get("name")) : "New Folder";
        return ResponseEntity.status(HttpStatus.CREATED).body(folderService.createFolderCategory(userId, name));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FolderCategoryDto> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        Long userId = (principal != null) ? principal.userId() : 1L;
        String name = (body != null && body.containsKey("name")) ? String.valueOf(body.get("name")) : null;
        return ResponseEntity.ok(folderService.updateFolderCategory(userId, id, name));
    }
}

