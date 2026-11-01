package com.ushdrat.platform.identity.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.dto.OrganisationDto;
import com.ushdrat.platform.identity.service.OrganisationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organisations")
public class OrganisationController {

    private final OrganisationService organisationService;

    public OrganisationController(OrganisationService organisationService) {
        this.organisationService = organisationService;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<OrganisationDto>> list(BaseQueryRequest query) {
        return ResponseEntity.ok(organisationService.listOrganisations(query.pageable()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrganisationDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(organisationService.getOrganisationById(id));
    }

    @PostMapping
    public ResponseEntity<OrganisationDto> create(@RequestBody OrganisationDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(organisationService.createOrganisation(dto));
    }
}

