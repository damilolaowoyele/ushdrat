package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.ingestion.domain.DataElementEntity;
import com.ushdrat.platform.ingestion.dto.DataElementDto;
import com.ushdrat.platform.ingestion.repository.DataElementRepository;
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
@RequestMapping("/api/v1/data-elements")
public class DataElementController {

    private final DataElementRepository repository;

    public DataElementController(DataElementRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<DataElementDto>> list(BaseQueryRequest query) {
        int page = Math.max(0, query.page() - 1);
        int size = Math.max(1, query.pageSize());
        Sort sort = Sort.by(Sort.Direction.ASC, "name");

        Page<DataElementEntity> pageResult = repository.findAll(PageRequest.of(page, size, sort));
        List<DataElementDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), size));
    }

    private DataElementDto toDto(DataElementEntity entity) {
        DataElementDto dto = new DataElementDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setCode(entity.getCode());
        dto.setDescription(entity.getDescription());
        dto.setPeriodTypeId(entity.getPeriodTypeId());
        dto.setIsActive(entity.getIsActive());
        return dto;
    }
}

