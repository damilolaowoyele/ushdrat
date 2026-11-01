package com.ushdrat.platform.ingestion.etl;

import com.ushdrat.platform.analytics.duckdb.DuckDbConnectionManager;
import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.SQLException;

import static org.junit.jupiter.api.Assertions.*;

class ParquetMaterializerTest {

    private static DuckDbConnectionManager connectionManager;
    private static DuckDbTemplate duckDbTemplate;
    private static ParquetMaterializer materializer;

    @BeforeAll
    static void initDuckDb() throws SQLException {
        connectionManager = new DuckDbConnectionManager();
        ReflectionTestUtils.setField(connectionManager, "memoryLimit", "512MB");
        ReflectionTestUtils.setField(connectionManager, "maxThreads", 2);
        ReflectionTestUtils.setField(connectionManager, "tempDirectory", "/tmp/duckdb_test_spill");
        connectionManager.initialize();

        duckDbTemplate = new DuckDbTemplate(connectionManager);
        materializer = new ParquetMaterializer(duckDbTemplate);
    }

    @AfterAll
    static void cleanup() {
        if (connectionManager != null) {
            connectionManager.shutdown();
        }
    }

    @Test
    @DisplayName("materialize converts CSV to ZSTD Parquet with exact row count and schema")
    void materializeCsvToParquet() throws IOException {
        Path tempCsv = Files.createTempFile("test_input_", ".csv");
        Path tempParquet = Files.createTempFile("test_output_", ".parquet");
        Files.deleteIfExists(tempParquet);

        try {
            String csvContent = """
                facility_id,facility_name,beds,active
                101,Alkaleri General Hospital,50,true
                102,Bauchi Urban Clinic,12,true
                103,Ningi Comprehensive Center,35,false
                """;
            Files.writeString(tempCsv, csvContent);

            ParquetMaterializer.MaterializationResult result = materializer.materialize(tempCsv, tempParquet);

            assertTrue(Files.exists(tempParquet));
            assertEquals(3L, result.rowCount());
            assertEquals(4, result.columns().size());

            assertEquals("facility_id", result.columns().get(0).name());
            assertEquals("facility_name", result.columns().get(1).name());
            assertEquals("beds", result.columns().get(2).name());
            assertEquals("active", result.columns().get(3).name());

            // Exact row count invariant
            long exactCount = materializer.getExactRowCount(tempParquet);
            assertEquals(3L, exactCount);
        } finally {
            Files.deleteIfExists(tempCsv);
            Files.deleteIfExists(tempParquet);
        }
    }
}

