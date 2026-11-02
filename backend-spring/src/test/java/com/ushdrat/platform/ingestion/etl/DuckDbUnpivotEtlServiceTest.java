package com.ushdrat.platform.ingestion.etl;

import com.ushdrat.platform.analytics.duckdb.DuckDbConnectionManager;
import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.ingestion.domain.DataElementEntity;
import com.ushdrat.platform.ingestion.repository.DataElementRepository;
import com.ushdrat.platform.ingestion.service.BulkFacilityResolver;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DuckDbUnpivotEtlServiceTest {

    private DuckDbTemplate duckDbTemplate;
    private BulkFacilityResolver bulkFacilityResolver;
    private DataElementRepository dataElementRepository;
    private DuckDbUnpivotEtlService etlService;
    private Path tempParquet;

    @BeforeEach
    void setUp() throws Exception {
        DuckDbConnectionManager connManager = new DuckDbConnectionManager();
        connManager.initialize();
        duckDbTemplate = new DuckDbTemplate(connManager);
        bulkFacilityResolver = mock(BulkFacilityResolver.class);
        dataElementRepository = mock(DataElementRepository.class);

        when(dataElementRepository.findAll()).thenReturn(Collections.emptyList());
        when(bulkFacilityResolver.resolveFacilityId("FAC001")).thenReturn(101L);
        when(bulkFacilityResolver.resolveFacilityId("FAC002")).thenReturn(102L);

        etlService = new DuckDbUnpivotEtlService(duckDbTemplate, bulkFacilityResolver, dataElementRepository);

        // Create a small test parquet file using DuckDB
        tempParquet = Files.createTempFile("test_upload_", ".parquet");
        try (Connection con = DriverManager.getConnection("jdbc:duckdb:");
             Statement st = con.createStatement()) {
            st.execute(String.format("""
                COPY (
                    SELECT 'FAC001' AS facility_code, '2026-05' AS month, 25 AS malaria_cases, 40 AS anc_cases
                    UNION ALL
                    SELECT 'FAC002' AS facility_code, '2026-05' AS month, 15 AS malaria_cases, 30 AS anc_cases
                ) TO '%s' (FORMAT PARQUET);
                """, tempParquet.toAbsolutePath()));
        }
    }

    @AfterEach
    void tearDown() {
        try { Files.deleteIfExists(tempParquet); } catch (Exception ignored) {}
    }

    @Test
    @DisplayName("REQ-ETL-02: Processes Angular FileDatasourceUploadPayload with explicit value mappings and column overrides")
    void testUnpivotWithAngularMappingsPayload() {
        DuckDbUnpivotEtlService.HarmonizeRequest request = new DuckDbUnpivotEtlService.HarmonizeRequest(
                tempParquet,
                null,
                "facility_code",
                "dhis2_uid",
                "master_hf_id",
                "month",
                List.of(
                        new DuckDbUnpivotEtlService.ValueColumnMapping("malaria_cases", 10L),
                        new DuckDbUnpivotEtlService.ValueColumnMapping("anc_cases", 11L)
                ),
                List.of("facility_code", "month"),
                1L
        );

        int count = etlService.unpivotAndHarmonize(request);

        assertEquals(4, count, "Should unpivot 2 rows * 2 metrics = 4 observation records");

        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<BulkFacilityResolver.DataValueRecord>> batchCaptor = ArgumentCaptor.forClass(List.class);
        verify(bulkFacilityResolver, times(1)).executeBatchUpsert(batchCaptor.capture());

        List<BulkFacilityResolver.DataValueRecord> records = batchCaptor.getValue();
        assertEquals(4, records.size());

        // Verify that data elements 10 and 11 and facility IDs 101 and 102 are mapped
        assertTrue(records.stream().anyMatch(r -> r.dataElementId().equals(10L) && r.organisationUnitId().equals(101L) && r.value().equals("25")));
        assertTrue(records.stream().anyMatch(r -> r.dataElementId().equals(11L) && r.organisationUnitId().equals(101L) && r.value().equals("40")));
        assertTrue(records.stream().anyMatch(r -> r.dataElementId().equals(10L) && r.organisationUnitId().equals(102L) && r.value().equals("15")));
        assertTrue(records.stream().anyMatch(r -> r.dataElementId().equals(11L) && r.organisationUnitId().equals(102L) && r.value().equals("30")));
    }
}
