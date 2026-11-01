package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.ingestion.domain.PeriodTypeEntity;
import com.ushdrat.platform.ingestion.dto.PeriodTypeDto;
import com.ushdrat.platform.ingestion.repository.PeriodTypeRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/period_types")
public class PeriodTypeController {

    private final PeriodTypeRepository repository;

    public PeriodTypeController(PeriodTypeRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<PeriodTypeDto>> list(BaseQueryRequest query) {
        int page = Math.max(0, query.page() - 1);
        int size = Math.max(1, query.pageSize());
        Sort sort = Sort.by(Sort.Direction.ASC, "id");

        Page<PeriodTypeEntity> pageResult = repository.findAll(PageRequest.of(page, size, sort));
        List<PeriodTypeDto> dtos = pageResult.getContent().stream()
                .map(entity -> new PeriodTypeDto(entity.getId(), entity.getName()))
                .toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), size));
    }
}

