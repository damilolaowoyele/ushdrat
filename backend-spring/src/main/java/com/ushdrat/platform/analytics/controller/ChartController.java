package com.ushdrat.platform.analytics.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.analytics.domain.ChartEntity;
import com.ushdrat.platform.analytics.dto.ChartDto;
import com.ushdrat.platform.analytics.repository.ChartRepository;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/charts")
public class ChartController {

    private final ChartRepository repository;
    private final ObjectMapper objectMapper;

    public ChartController(ChartRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<ChartDto>> list(BaseQueryRequest query) {
        Pageable pageable = query.pageable() != null ? query.pageable() : PageRequest.of(Math.max(0, query.page() - 1), Math.max(1, query.pageSize()));
        Page<ChartEntity> pageResult = repository.findAll(pageable);
        List<ChartDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), query.pageSize()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> getById(@PathVariable Long id) {
        ChartEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chart not found with id: " + id));
        return ResponseEntity.ok(toDto(entity));
    }

    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE, MediaType.APPLICATION_JSON_VALUE})
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> create(
            @RequestParam(value = "chart", required = false) String chartJson,
            @RequestBody(required = false) ChartDto bodyDto,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {

        ChartDto dto = bodyDto;
        if (chartJson != null && !chartJson.isBlank()) {
            dto = objectMapper.readValue(chartJson, ChartDto.class);
        }

        ChartEntity entity = new ChartEntity();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setChartType(dto.getChartType() != null ? dto.getChartType() : "bar");
        entity.setDimensions(dto.getDimensions());
        entity.setMetrics(dto.getMetrics());
        entity.setFilters(dto.getFilters());
        entity.setOptions(dto.getOptions());
        entity.setDatasetId(dto.getDatasetId());
        if (principal != null) {
            entity.setUserId(principal.getUserId());
        }

        ChartEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @PutMapping(value = "/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE, MediaType.APPLICATION_JSON_VALUE})
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> update(
            @PathVariable Long id,
            @RequestParam(value = "chart", required = false) String chartJson,
            @RequestBody(required = false) ChartDto bodyDto,
            @RequestPart(value = "file", required = false) MultipartFile file) throws Exception {

        ChartEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chart not found with id: " + id));

        ChartDto dto = bodyDto;
        if (chartJson != null && !chartJson.isBlank()) {
            dto = objectMapper.readValue(chartJson, ChartDto.class);
        }

        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getChartType() != null) entity.setChartType(dto.getChartType());
        if (dto.getDimensions() != null) entity.setDimensions(dto.getDimensions());
        if (dto.getMetrics() != null) entity.setMetrics(dto.getMetrics());
        if (dto.getFilters() != null) entity.setFilters(dto.getFilters());
        if (dto.getOptions() != null) entity.setOptions(dto.getOptions());
        if (dto.getDatasetId() != null) entity.setDatasetId(dto.getDatasetId());

        ChartEntity saved = repository.save(entity);
        return ResponseEntity.ok(toDto(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Chart not found with id: " + id);
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private ChartDto toDto(ChartEntity entity) {
        ChartDto dto = new ChartDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setChartType(entity.getChartType());
        dto.setDimensions(entity.getDimensions());
        dto.setMetrics(entity.getMetrics());
        dto.setFilters(entity.getFilters());
        dto.setOptions(entity.getOptions());
        dto.setDatasetId(entity.getDatasetId());
        dto.setUserId(entity.getUserId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}

