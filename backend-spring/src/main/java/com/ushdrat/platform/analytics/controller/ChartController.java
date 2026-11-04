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
    private final com.ushdrat.platform.ingestion.service.FileIngestionService fileIngestionService;

    public ChartController(ChartRepository repository, ObjectMapper objectMapper, com.ushdrat.platform.ingestion.service.FileIngestionService fileIngestionService) {
        this.repository = repository;
        this.objectMapper = objectMapper;
        this.fileIngestionService = fileIngestionService;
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

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> createJson(
            @RequestBody ChartDto bodyDto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {
        return createInternal(bodyDto, null, principal);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> createMultipart(
            @RequestParam(value = "chart", required = false) String chartJson,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {
        ChartDto dto = (chartJson != null && !chartJson.isBlank())
                ? objectMapper.readValue(chartJson, ChartDto.class)
                : new ChartDto();
        return createInternal(dto, file, principal);
    }

    private ResponseEntity<ChartDto> createInternal(
            ChartDto dto,
            MultipartFile file,
            UshdratUserPrincipal principal) throws Exception {

        ChartEntity entity = new ChartEntity();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setChartType(dto.getChartType() != null ? dto.getChartType() : "bar");
        entity.setDimensions(toJsonString(dto.getDimensions()));
        entity.setMetrics(toJsonString(dto.getMetrics()));
        entity.setFilters(toJsonString(dto.getFilters()));
        entity.setOptions(toJsonString(dto.getOptions()));
        entity.setDatasetId(dto.getDatasetId());
        if (principal != null) {
            entity.setUserId(principal.getUserId());
        }

        if (file != null && !file.isEmpty()) {
            java.nio.file.Path thumbnailPath = fileIngestionService.stageUploadedFile(file);
            java.util.Map<String, Object> opts = dto.getOptions() instanceof java.util.Map ? new java.util.LinkedHashMap<>((java.util.Map<String, Object>) dto.getOptions()) : new java.util.LinkedHashMap<>();
            opts.put("thumbnail", thumbnailPath.getFileName().toString());
            opts.put("file_path", thumbnailPath.toString());
            entity.setOptions(toJsonString(opts));
        }

        ChartEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> updateJson(
            @PathVariable Long id,
            @RequestBody ChartDto bodyDto) throws Exception {
        return updateInternal(id, bodyDto, null);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDto> updateMultipart(
            @PathVariable Long id,
            @RequestParam(value = "chart", required = false) String chartJson,
            @RequestPart(value = "file", required = false) MultipartFile file) throws Exception {
        ChartDto dto = (chartJson != null && !chartJson.isBlank())
                ? objectMapper.readValue(chartJson, ChartDto.class)
                : new ChartDto();
        return updateInternal(id, dto, file);
    }

    private ResponseEntity<ChartDto> updateInternal(
            Long id,
            ChartDto dto,
            MultipartFile file) throws Exception {

        ChartEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Chart not found with id: " + id));

        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getChartType() != null) entity.setChartType(dto.getChartType());
        if (dto.getDimensions() != null) entity.setDimensions(toJsonString(dto.getDimensions()));
        if (dto.getMetrics() != null) entity.setMetrics(toJsonString(dto.getMetrics()));
        if (dto.getFilters() != null) entity.setFilters(toJsonString(dto.getFilters()));
        if (dto.getOptions() != null) entity.setOptions(toJsonString(dto.getOptions()));
        if (dto.getDatasetId() != null) entity.setDatasetId(dto.getDatasetId());

        if (file != null && !file.isEmpty()) {
            java.nio.file.Path thumbnailPath = fileIngestionService.stageUploadedFile(file);
            Object currentOpts = parseJsonOrRaw(entity.getOptions());
            java.util.Map<String, Object> opts = currentOpts instanceof java.util.Map ? new java.util.LinkedHashMap<>((java.util.Map<String, Object>) currentOpts) : new java.util.LinkedHashMap<>();
            opts.put("thumbnail", thumbnailPath.getFileName().toString());
            opts.put("file_path", thumbnailPath.toString());
            entity.setOptions(toJsonString(opts));
        }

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
        dto.setDimensions(parseJsonOrRaw(entity.getDimensions()));
        dto.setMetrics(parseJsonOrRaw(entity.getMetrics()));
        dto.setFilters(parseJsonOrRaw(entity.getFilters()));
        Object parsedOpts = parseJsonOrRaw(entity.getOptions());
        dto.setOptions(parsedOpts);
        dto.setDatasetId(entity.getDatasetId());
        dto.setUserId(entity.getUserId());
        if (parsedOpts instanceof java.util.Map map && map.containsKey("file_path")) {
            dto.setFilePath((String) map.get("file_path"));
        }
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    private String toJsonString(Object obj) {
        if (obj == null) return null;
        if (obj instanceof String s) return s;
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return String.valueOf(obj);
        }
    }

    private Object parseJsonOrRaw(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return objectMapper.readTree(json);
        } catch (Exception e) {
            return json;
        }
    }
}

