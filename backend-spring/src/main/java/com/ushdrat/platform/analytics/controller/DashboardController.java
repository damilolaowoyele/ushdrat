package com.ushdrat.platform.analytics.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.analytics.domain.DashboardEntity;
import com.ushdrat.platform.analytics.dto.DashboardDto;
import com.ushdrat.platform.analytics.repository.DashboardRepository;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.service.FileIngestionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboards")
public class DashboardController {

    private final DashboardRepository repository;
    private final FileIngestionService fileIngestionService;
    private final ObjectMapper objectMapper;

    public DashboardController(
            DashboardRepository repository,
            FileIngestionService fileIngestionService,
            ObjectMapper objectMapper) {
        this.repository = repository;
        this.fileIngestionService = fileIngestionService;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<DashboardDto>> list(BaseQueryRequest query) {
        Pageable pageable = query.pageable() != null ? query.pageable() : PageRequest.of(Math.max(0, query.page() - 1), Math.max(1, query.pageSize()));
        Page<DashboardEntity> pageResult = repository.findAll(pageable);
        List<DashboardDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), query.pageSize()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DashboardDto> getById(@PathVariable Long id) {
        DashboardEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dashboard not found with id: " + id));
        return ResponseEntity.ok(toDto(entity));
    }

    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE, MediaType.APPLICATION_JSON_VALUE})
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DashboardDto> create(
            @RequestParam(value = "dashboard", required = false) String dashJson,
            @RequestBody(required = false) DashboardDto bodyDto,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {

        DashboardDto dto = bodyDto;
        if (dashJson != null && !dashJson.isBlank()) {
            dto = objectMapper.readValue(dashJson, DashboardDto.class);
        }

        DashboardEntity entity = new DashboardEntity();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setCharts(dto.getCharts());
        entity.setExtra(dto.getExtra());
        entity.setFilter(dto.getFilter());
        if (principal != null) {
            entity.setUserId(principal.getUserId());
        }

        // Retiring D14: Store thumbnail preview file path safely
        if (file != null && !file.isEmpty()) {
            Path thumbnailPath = fileIngestionService.stageUploadedFile(file);
            entity.setFilePath(thumbnailPath.toString());
        }

        DashboardEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @PutMapping(value = "/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE, MediaType.APPLICATION_JSON_VALUE})
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DashboardDto> update(
            @PathVariable Long id,
            @RequestParam(value = "dashboard", required = false) String dashJson,
            @RequestBody(required = false) DashboardDto bodyDto,
            @RequestPart(value = "file", required = false) MultipartFile file) throws Exception {

        DashboardEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dashboard not found with id: " + id));

        DashboardDto dto = bodyDto;
        if (dashJson != null && !dashJson.isBlank()) {
            dto = objectMapper.readValue(dashJson, DashboardDto.class);
        }

        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getCharts() != null) entity.setCharts(dto.getCharts());
        if (dto.getExtra() != null) entity.setExtra(dto.getExtra());
        if (dto.getFilter() != null) entity.setFilter(dto.getFilter());

        if (file != null && !file.isEmpty()) {
            Path thumbnailPath = fileIngestionService.stageUploadedFile(file);
            entity.setFilePath(thumbnailPath.toString());
        }

        DashboardEntity saved = repository.save(entity);
        return ResponseEntity.ok(toDto(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Dashboard not found with id: " + id);
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private DashboardDto toDto(DashboardEntity entity) {
        DashboardDto dto = new DashboardDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setCharts(entity.getCharts());
        dto.setExtra(entity.getExtra());
        dto.setFilter(entity.getFilter());
        dto.setFilePath(entity.getFilePath());
        dto.setUserId(entity.getUserId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}

