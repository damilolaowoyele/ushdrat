package com.ushdrat.platform.catalog.controller;

import com.ushdrat.platform.catalog.dto.DatasetDto;
import com.ushdrat.platform.catalog.service.DatasetCatalogService;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/datasets")
public class DatasetController {

    private final DatasetCatalogService datasetCatalogService;

    public DatasetController(DatasetCatalogService datasetCatalogService) {
        this.datasetCatalogService = datasetCatalogService;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<DatasetDto>> list(
            BaseQueryRequest query,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        return ResponseEntity.ok(datasetCatalogService.listDatasets(query, principal));
    }

    @GetMapping("/{id}")
    @PreAuthorize("@accessEvaluator.canAccess(#id, 'dataset', 'READ')")
    public ResponseEntity<DatasetDto> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        return ResponseEntity.ok(datasetCatalogService.getDatasetById(id, principal));
    }

    @PutMapping("/{id}")
    @PreAuthorize("@accessEvaluator.canAccess(#id, 'dataset', 'WRITE')")
    public ResponseEntity<DatasetDto> update(
            @PathVariable Long id,
            @RequestBody DatasetDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        return ResponseEntity.ok(datasetCatalogService.updateDataset(id, dto, principal));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@accessEvaluator.canAccess(#id, 'dataset', 'ADMIN')")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {
        datasetCatalogService.deleteDataset(id, principal);
        return ResponseEntity.noContent().build();
    }
}

