package com.ushdrat.platform.analytics.controller;

import com.ushdrat.platform.analytics.domain.IndicatorEntity;
import com.ushdrat.platform.analytics.dto.IndicatorDto;
import com.ushdrat.platform.analytics.repository.IndicatorRepository;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/indicators")
public class IndicatorController {

    private final IndicatorRepository repository;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    public IndicatorController(IndicatorRepository repository, com.fasterxml.jackson.databind.ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<IndicatorDto>> list(BaseQueryRequest query) {
        Pageable pageable = query.pageable() != null ? query.pageable() : PageRequest.of(Math.max(0, query.page() - 1), Math.max(1, query.pageSize()));
        Page<IndicatorEntity> pageResult = repository.findAll(pageable);
        List<IndicatorDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), query.pageSize()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<IndicatorDto> getById(@PathVariable Long id) {
        IndicatorEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Indicator not found with id: " + id));
        return ResponseEntity.ok(toDto(entity));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<IndicatorDto> create(
            @RequestBody IndicatorDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        IndicatorEntity entity = new IndicatorEntity();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        entity.setNumerator(toJsonString(dto.getNumerator()));
        entity.setDenominator(toJsonString(dto.getDenominator()));
        entity.setFactor(dto.getFactor() != null ? dto.getFactor() : 100.0);
        entity.setThresholds(toJsonString(dto.getThresholds()));
        entity.setCategoryId(dto.getCategoryId());
        entity.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        if (principal != null) {
            entity.setCreatedBy(principal.getUserId());
        }

        IndicatorEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<IndicatorDto> update(@PathVariable Long id, @RequestBody IndicatorDto dto) {
        IndicatorEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Indicator not found with id: " + id));

        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getNumerator() != null) entity.setNumerator(toJsonString(dto.getNumerator()));
        if (dto.getDenominator() != null) entity.setDenominator(toJsonString(dto.getDenominator()));
        if (dto.getFactor() != null) entity.setFactor(dto.getFactor());
        if (dto.getThresholds() != null) entity.setThresholds(toJsonString(dto.getThresholds()));
        if (dto.getCategoryId() != null) entity.setCategoryId(dto.getCategoryId());
        if (dto.getIsActive() != null) entity.setIsActive(dto.getIsActive());

        IndicatorEntity saved = repository.save(entity);
        return ResponseEntity.ok(toDto(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Indicator not found with id: " + id);
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private IndicatorDto toDto(IndicatorEntity entity) {
        IndicatorDto dto = new IndicatorDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setNumerator(parseJsonOrRaw(entity.getNumerator()));
        dto.setDenominator(parseJsonOrRaw(entity.getDenominator()));
        dto.setFactor(entity.getFactor());
        dto.setThresholds(parseJsonOrRaw(entity.getThresholds()));
        dto.setCategoryId(entity.getCategoryId());
        dto.setIsActive(entity.getIsActive());
        dto.setCreatedBy(entity.getCreatedBy());
        dto.setCreatedAt(entity.getCreatedAt());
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

