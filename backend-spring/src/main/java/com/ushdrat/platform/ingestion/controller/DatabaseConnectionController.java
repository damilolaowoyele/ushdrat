package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.domain.DatabaseConnectionEntity;
import com.ushdrat.platform.ingestion.dto.ConnectionDto;
import com.ushdrat.platform.ingestion.repository.DatabaseConnectionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/database_connections")
public class DatabaseConnectionController {

    private final DatabaseConnectionRepository repository;

    public DatabaseConnectionController(DatabaseConnectionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<ConnectionDto>> list(
            BaseQueryRequest query,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        Pageable pageable = query.pageable() != null ? query.pageable() : PageRequest.of(Math.max(0, query.page() - 1), Math.max(1, query.pageSize()));

        Specification<DatabaseConnectionEntity> spec = Specification.where(null);
        if (principal != null && !principal.isSuperAdmin() && principal.getOrgUnitId() != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("organisationId"), principal.getOrgUnitId()));
        }

        Page<DatabaseConnectionEntity> pageResult = repository.findAll(spec, pageable);
        List<ConnectionDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), query.pageSize()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ConnectionDto> create(
            @RequestBody ConnectionDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatabaseConnectionEntity entity = new DatabaseConnectionEntity();
        entity.setName(dto.getName());
        entity.setDbType(dto.getDbType());
        entity.setHost(dto.getHost());
        entity.setPort(dto.getPort());
        entity.setDatabase(dto.getDatabase());
        entity.setUsername(dto.getUsername());
        entity.setPassword(dto.getPassword());
        entity.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        if (principal != null) {
            entity.setUserId(principal.getUserId());
            entity.setOrganisationId(principal.getOrgUnitId());
        }

        DatabaseConnectionEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ConnectionDto> getById(@PathVariable Long id) {
        DatabaseConnectionEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DatabaseConnection not found with id: " + id));
        return ResponseEntity.ok(toDto(entity));
    }

    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ConnectionDto> update(@PathVariable Long id, @RequestBody ConnectionDto dto) {
        DatabaseConnectionEntity entity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DatabaseConnection not found with id: " + id));

        if (dto.getName() != null) entity.setName(dto.getName());
        if (dto.getDbType() != null) entity.setDbType(dto.getDbType());
        if (dto.getHost() != null) entity.setHost(dto.getHost());
        if (dto.getPort() != null) entity.setPort(dto.getPort());
        if (dto.getDatabase() != null) entity.setDatabase(dto.getDatabase());
        if (dto.getUsername() != null) entity.setUsername(dto.getUsername());
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) entity.setPassword(dto.getPassword());
        if (dto.getIsActive() != null) entity.setIsActive(dto.getIsActive());

        DatabaseConnectionEntity saved = repository.save(entity);
        return ResponseEntity.ok(toDto(saved));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("DatabaseConnection not found with id: " + id);
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private ConnectionDto toDto(DatabaseConnectionEntity entity) {
        ConnectionDto dto = new ConnectionDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDbType(entity.getDbType());
        dto.setHost(entity.getHost());
        dto.setPort(entity.getPort());
        dto.setDatabase(entity.getDatabase());
        dto.setUsername(entity.getUsername());
        dto.setIsActive(entity.getIsActive());
        dto.setUserId(entity.getUserId());
        dto.setOrganisationId(entity.getOrganisationId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
