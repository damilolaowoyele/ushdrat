package com.ushdrat.platform.identity.service;

import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.domain.OrganisationEntity;
import com.ushdrat.platform.identity.dto.OrganisationDto;
import com.ushdrat.platform.identity.repository.OrganisationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrganisationService {

    private final OrganisationRepository organisationRepository;

    public OrganisationService(OrganisationRepository organisationRepository) {
        this.organisationRepository = organisationRepository;
    }

    public PaginatedResponseDto<OrganisationDto> listOrganisations(Pageable pageable) {
        Page<OrganisationEntity> page = organisationRepository.findAll(pageable);
        List<OrganisationDto> dtos = page.getContent().stream()
                .map(this::toDto)
                .toList();
        return new PaginatedResponseDto<>(page.getTotalElements(), page.getNumber() + 1, dtos);
    }

    public OrganisationDto getOrganisationById(Long id) {
        OrganisationEntity org = organisationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organisation", id));
        return toDto(org);
    }

    @Transactional
    public OrganisationDto createOrganisation(OrganisationDto dto) {
        OrganisationEntity org = new OrganisationEntity(dto.name(), dto.description());
        if (dto.isActive() != null) {
            org.setIsActive(dto.isActive());
        }
        OrganisationEntity saved = organisationRepository.save(org);
        return toDto(saved);
    }

    private OrganisationDto toDto(OrganisationEntity entity) {
        return new OrganisationDto(
                entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getIsActive(),
                entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null
        );
    }
}

