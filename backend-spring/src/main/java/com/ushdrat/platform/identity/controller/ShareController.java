package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.identity.dto.CreateShareResponseDto;
import com.ushdrat.platform.identity.dto.ShareRequestDto;
import com.ushdrat.platform.identity.dto.ShareResponseDto;
import com.ushdrat.platform.identity.service.ShareService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/shares")
public class ShareController {

    private final ShareService shareService;

    public ShareController(ShareService shareService) {
        this.shareService = shareService;
    }

    @GetMapping
    @PreAuthorize("@accessEvaluator.canAccess(#itemId, #itemType, 'READ')")
    public ResponseEntity<ShareResponseDto> getShares(
            @RequestParam(name = "item_id") Long itemId,
            @RequestParam(name = "item_type") String itemType) {
        return ResponseEntity.ok(shareService.getShares(itemId, itemType));
    }

    @PostMapping
    @PreAuthorize("@accessEvaluator.canAccess(#req.itemId(), #req.itemType(), 'ADMIN')")
    public ResponseEntity<CreateShareResponseDto> saveShares(@RequestBody ShareRequestDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shareService.saveShares(req));
    }

    @DeleteMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteShare(
            @RequestParam(name = "id", required = false) Long id,
            @RequestParam(name = "type", required = false) String type) {
        shareService.deleteShare(id, type);
        return ResponseEntity.ok(Map.of("message", "Dataset share " + id + " deleted"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> deleteShareById(
            @PathVariable Long id,
            @RequestParam(name = "type", required = false) String type) {
        shareService.deleteShare(id, type);
        return ResponseEntity.ok(Map.of("message", "Dataset share " + id + " deleted"));
    }
}

