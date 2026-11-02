package com.ushdrat.platform.analytics.controller;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.analytics.mart.FacilityAnalyticsMartEngine;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.ResultSetMetaData;
import java.util.*;

@RestController
@RequestMapping("/api/v1/data-set-creator")
public class FacilityMartController {

    private final FacilityAnalyticsMartEngine martEngine;
    private final DuckDbTemplate duckDbTemplate;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    public FacilityMartController(FacilityAnalyticsMartEngine martEngine, DuckDbTemplate duckDbTemplate) {
        this.martEngine = martEngine;
        this.duckDbTemplate = duckDbTemplate;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getData(
            @RequestParam(value = "page", defaultValue = "1") int page,
            @RequestParam(value = "pageSize", required = false) Integer pageSizeParam,
            @RequestParam(value = "page_size", required = false) Integer pageSizeSnake) {

        int pageSize = pageSizeParam != null ? pageSizeParam : (pageSizeSnake != null ? pageSizeSnake : 20);
        Path martPath = Paths.get(vaultsBasePath, "default", "data_full.parquet").toAbsolutePath().normalize();
        Map<String, Object> response = new HashMap<>();

        if (!Files.exists(martPath)) {
            response.put("total", 0L);
            response.put("page", page);
            response.put("columns", Collections.emptyList());
            response.put("data", Collections.emptyList());

            Map<String, Object> emptyPagination = new LinkedHashMap<>();
            emptyPagination.put("page", page);
            emptyPagination.put("page_size", pageSize);
            emptyPagination.put("total", 0L);
            emptyPagination.put("total_pages", 0);
            response.put("pagination", emptyPagination);

            return ResponseEntity.ok(response);
        }

        int offset = Math.max(0, page - 1) * pageSize;
        String countSql = String.format("SELECT COALESCE(SUM(num_rows), 0)::BIGINT AS total FROM parquet_file_metadata('%s');", martPath);
        Long total = duckDbTemplate.query(countSql, rs -> rs.next() ? rs.getLong("total") : 0L);
        long totalVal = total != null ? total : 0L;

        String querySql = String.format("SELECT * FROM read_parquet('%s') LIMIT %d OFFSET %d;", martPath, pageSize, offset);
        Map<String, Object> pageData = duckDbTemplate.query(querySql, rs -> {
            ResultSetMetaData meta = rs.getMetaData();
            int colCount = meta.getColumnCount();
            List<String> cols = new ArrayList<>();
            for (int i = 1; i <= colCount; i++) {
                cols.add(meta.getColumnLabel(i));
            }

            List<Map<String, Object>> rows = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> row = new LinkedHashMap<>();
                for (int i = 1; i <= colCount; i++) {
                    row.put(cols.get(i - 1), rs.getObject(i));
                }
                rows.add(row);
            }

            Map<String, Object> res = new HashMap<>();
            res.put("columns", cols);
            res.put("data", rows);
            return res;
        });

        int totalPages = pageSize > 0 ? (int) Math.ceil((double) totalVal / pageSize) : 0;
        Map<String, Object> pagination = new LinkedHashMap<>();
        pagination.put("page", page);
        pagination.put("page_size", pageSize);
        pagination.put("total", totalVal);
        pagination.put("total_pages", totalPages);

        response.put("total", totalVal);
        response.put("page", page);
        response.put("columns", pageData.get("columns"));
        response.put("data", pageData.get("data"));
        response.put("pagination", pagination);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> generate(@AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {
        Long userId = principal != null ? principal.getUserId() : null;
        long rowCount = martEngine.generateFacilityMart(userId);

        Map<String, Object> res = new HashMap<>();
        res.put("status", "success");
        res.put("message", "Facility Analytics Mart generated successfully");
        res.put("records_generated", rowCount);
        return ResponseEntity.ok(res);
    }
}

