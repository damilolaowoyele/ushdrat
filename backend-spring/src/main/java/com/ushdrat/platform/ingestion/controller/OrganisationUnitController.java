package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.ingestion.domain.OrganisationUnitEntity;
import com.ushdrat.platform.ingestion.dto.OrganisationUnitDto;
import com.ushdrat.platform.ingestion.repository.OrganisationUnitRepository;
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
@RequestMapping("/api/v1/organisation-units")
public class OrganisationUnitController {

    private final OrganisationUnitRepository repository;

    public OrganisationUnitController(OrganisationUnitRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<OrganisationUnitDto>> list(BaseQueryRequest query) {
        int page = Math.max(0, query.page() - 1);
        int size = Math.max(1, query.pageSize());
        Sort sort = Sort.by(Sort.Direction.ASC, "name");

        Page<OrganisationUnitEntity> pageResult = repository.findAll(PageRequest.of(page, size, sort));
        List<OrganisationUnitDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), size));
    }

    private OrganisationUnitDto toDto(OrganisationUnitEntity entity) {
        OrganisationUnitDto dto = new OrganisationUnitDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setOrganisationUnitCode(entity.getOrganisationUnitCode());
        dto.setLevel(entity.getLevel());
        dto.setParentId(entity.getParentId());
        dto.setOwnership(entity.getOwnership());
        dto.setLevelOfCare(entity.getLevelOfCare());
        return dto;
    }
}

