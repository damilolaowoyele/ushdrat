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

    public IndicatorController(IndicatorRepository repository) {
        this.repository = repository;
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
        entity.setNumerator(dto.getNumerator());
        entity.setDenominator(dto.getDenominator());
        entity.setFactor(dto.getFactor() != null ? dto.getFactor() : 100.0);
        entity.setThresholds(dto.getThresholds());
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
        if (dto.getNumerator() != null) entity.setNumerator(dto.getNumerator());
        if (dto.getDenominator() != null) entity.setDenominator(dto.getDenominator());
        if (dto.getFactor() != null) entity.setFactor(dto.getFactor());
        if (dto.getThresholds() != null) entity.setThresholds(dto.getThresholds());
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
        dto.setNumerator(entity.getNumerator());
        dto.setDenominator(entity.getDenominator());
        dto.setFactor(entity.getFactor());
        dto.setThresholds(entity.getThresholds());
        dto.setCategoryId(entity.getCategoryId());
        dto.setIsActive(entity.getIsActive());
        dto.setCreatedBy(entity.getCreatedBy());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}

