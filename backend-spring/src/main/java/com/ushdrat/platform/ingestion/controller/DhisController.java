package com.ushdrat.platform.ingestion.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.service.DhisSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/dhis")
public class DhisController {

    private final DhisSyncService dhisSyncService;

    public DhisController(DhisSyncService dhisSyncService) {
        this.dhisSyncService = dhisSyncService;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> handleProcess(
            @RequestBody JsonNode payload,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        String typeOfProcess = payload.path("type_of_process").asText("");
        String baseUrl = payload.path("base_url").asText("");
        String username = payload.path("username").asText("");
        String password = payload.path("password").asText("");

        return switch (typeOfProcess.toLowerCase()) {
            case "login" -> ResponseEntity.ok(dhisSyncService.login(baseUrl, username, password));
            case "fetch_data_structure" -> ResponseEntity.ok(dhisSyncService.fetchDataStructure(baseUrl, username, password));
            case "sync_now" -> {
                Long userId = principal != null ? principal.getUserId() : null;
                yield ResponseEntity.ok(dhisSyncService.syncNow(payload, userId));
            }
            default -> {
                Map<String, Object> err = new HashMap<>();
                err.put("status", "error");
                err.put("message", "Unsupported type_of_process: " + typeOfProcess);
                yield ResponseEntity.badRequest().body(err);
            }
        };
    }
}

