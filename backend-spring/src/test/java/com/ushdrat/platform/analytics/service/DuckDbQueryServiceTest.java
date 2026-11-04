package com.ushdrat.platform.analytics.service;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.ingestion.dto.DataPageRequestDto.FilterConditionDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class DuckDbQueryServiceTest {

    private DuckDbTemplate duckDbTemplate;
    private DuckDbQueryService queryService;

    @BeforeEach
    void setUp() {
        duckDbTemplate = Mockito.mock(DuckDbTemplate.class);
        queryService = new DuckDbQueryService(duckDbTemplate);
    }

    @Test
    @DisplayName("USING SAMPLE clause must be placed after WHERE and before LIMIT (REQ-CAT-03, REQ-CAT-06, Defect D20)")
    void usingSamplePositionedAfterWhereClause() throws IOException {
        Path tempFile = Files.createTempFile("test_sample_", ".parquet");
        try {
            when(duckDbTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            List<FilterConditionDto> filters = List.of(
                    new FilterConditionDto("facility_name", "=", "General Hospital"),
                    new FilterConditionDto("anc_visits", ">", 50)
            );

            queryService.queryData(tempFile.toString(), 1, 20, true, filters, 100L);

            ArgumentCaptor<String> sqlCaptor = ArgumentCaptor.forClass(String.class);
            verify(duckDbTemplate).queryForList(sqlCaptor.capture());

            String capturedSql = sqlCaptor.getValue();

            // Assertions for exact clause ordering
            assertTrue(capturedSql.contains("FROM read_parquet("));
            assertTrue(capturedSql.contains("WHERE"));
            assertTrue(capturedSql.contains("USING SAMPLE 20 ROWS"));
            assertTrue(capturedSql.contains("LIMIT 20 OFFSET 0;"));

            int fromIdx = capturedSql.indexOf("FROM read_parquet(");
            int whereIdx = capturedSql.indexOf("WHERE");
            int sampleIdx = capturedSql.indexOf("USING SAMPLE");
            int limitIdx = capturedSql.indexOf("LIMIT");

            assertTrue(fromIdx < whereIdx, "FROM must precede WHERE");
            assertTrue(whereIdx < sampleIdx, "WHERE clause must precede USING SAMPLE");
            assertTrue(sampleIdx < limitIdx, "USING SAMPLE must precede LIMIT/OFFSET");
        } finally {
            Files.deleteIfExists(tempFile);
        }
    }

    @Test
    @DisplayName("buildWhereClause formats equality, comparison, LIKE, and IN operators safely")
    void buildWhereClauseCorrectness() {
        List<FilterConditionDto> filters = List.of(
                new FilterConditionDto("status", "=", "ACTIVE"),
                new FilterConditionDto("count", ">=", 100),
                new FilterConditionDto("category", "IN", List.of("malaria", "hiv")),
                new FilterConditionDto("name", "LIKE", "%clinic%")
        );

        String whereClause = queryService.buildWhereClause(filters);

        assertTrue(whereClause.contains("\"status\" = 'ACTIVE'"));
        assertTrue(whereClause.contains("\"count\" >= 100"));
        assertTrue(whereClause.contains("\"category\" IN ('malaria', 'hiv')"));
        assertTrue(whereClause.contains("\"name\" LIKE '%clinic%'"));
    }
}

