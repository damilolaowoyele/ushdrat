package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.ingestion.domain.ConnectionLogEntity;
import com.ushdrat.platform.ingestion.dto.ConnectionLogDto;
import com.ushdrat.platform.ingestion.repository.ConnectionLogRepository;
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
@RequestMapping("/api/v1/connection_logs")
public class ConnectionLogController {

    private final ConnectionLogRepository repository;

    public ConnectionLogController(ConnectionLogRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<ConnectionLogDto>> list(BaseQueryRequest query) {
        int page = Math.max(0, query.page() - 1);
        int size = Math.max(1, query.pageSize());
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");

        Page<ConnectionLogEntity> pageResult = repository.findAll(PageRequest.of(page, size, sort));
        List<ConnectionLogDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), size));
    }

    private ConnectionLogDto toDto(ConnectionLogEntity entity) {
        ConnectionLogDto dto = new ConnectionLogDto();
        dto.setId(entity.getId());
        dto.setConnectionId(entity.getConnectionId());
        dto.setMessageType(entity.getMessageType());
        dto.setMessage(entity.getMessage());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}

