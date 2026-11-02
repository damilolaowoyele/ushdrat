package com.ushdrat.platform.ingestion.controller;

import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.ingestion.connector.JdbcMetadataIntrospector;
import com.ushdrat.platform.ingestion.domain.DatabaseConnectionEntity;
import com.ushdrat.platform.ingestion.dto.TestConnectionDto;
import com.ushdrat.platform.ingestion.dto.TestConnectionResponseDto;
import com.ushdrat.platform.ingestion.repository.DatabaseConnectionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/connections")
public class ConnectionTesterController {

    private final JdbcMetadataIntrospector introspector;
    private final DatabaseConnectionRepository dbConnectionRepository;

    public ConnectionTesterController(JdbcMetadataIntrospector introspector, DatabaseConnectionRepository dbConnectionRepository) {
        this.introspector = introspector;
        this.dbConnectionRepository = dbConnectionRepository;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<TestConnectionResponseDto> test(@RequestBody TestConnectionDto dto) {
        try {
            String jdbcUrl = introspector.buildJdbcUrl(
                    dto.getDbType(),
                    dto.getHost(),
                    dto.getPort(),
                    dto.getDatabase(),
                    dto.getUsername(),
                    dto.getPassword()
            );

            List<String> tables = introspector.listTables(jdbcUrl);
            return ResponseEntity.ok(TestConnectionResponseDto.success("Connection successful", tables));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(TestConnectionResponseDto.error("Connection failed: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> introspect(
            @PathVariable Long id,
            @RequestParam(value = "table_name", required = false) String tableName) {

        DatabaseConnectionEntity entity = dbConnectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found with id: " + id));

        String jdbcUrl = introspector.buildJdbcUrl(
                entity.getDbType(),
                entity.getHost(),
                entity.getPort(),
                entity.getDatabase(),
                entity.getUsername(),
                entity.getPassword()
        );

        Map<String, Object> result = new HashMap<>();
        try {
            if (tableName != null && !tableName.isBlank()) {
                List<Map<String, Object>> columns = introspector.listColumns(jdbcUrl, tableName);
                result.put("table_name", tableName);
                result.put("columns", columns);
            } else {
                List<String> tables = introspector.listTables(jdbcUrl);
                result.put("tables", tables);
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            result.put("error", "Introspection failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteConnection(@PathVariable Long id) {
        if (!dbConnectionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Connection not found with id: " + id);
        }
        dbConnectionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

