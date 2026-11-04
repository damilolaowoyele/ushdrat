package com.ushdrat.platform.analytics.mart;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.analytics.domain.IndicatorEntity;
import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.analytics.indicator.IndicatorFormulaCompiler;
import com.ushdrat.platform.analytics.repository.IndicatorRepository;
import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import de.siegmar.fastcsv.writer.CsvWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;

@Service
public class FacilityAnalyticsMartEngine {

    private static final Logger log = LoggerFactory.getLogger(FacilityAnalyticsMartEngine.class);

    private final DuckDbTemplate duckDbTemplate;
    private final JdbcTemplate jdbcTemplate;
    private final IndicatorRepository indicatorRepository;
    private final IndicatorFormulaCompiler formulaCompiler;
    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final ObjectMapper objectMapper;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    public FacilityAnalyticsMartEngine(
            DuckDbTemplate duckDbTemplate,
            JdbcTemplate jdbcTemplate,
            IndicatorRepository indicatorRepository,
            IndicatorFormulaCompiler formulaCompiler,
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            ObjectMapper objectMapper) {
        this.duckDbTemplate = duckDbTemplate;
        this.jdbcTemplate = jdbcTemplate;
        this.indicatorRepository = indicatorRepository;
        this.formulaCompiler = formulaCompiler;
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public long generateFacilityMart(Long currentUserId) throws IOException {
        log.info("Commencing 6-Stage Facility Analytics Mart generation");

        Path tempObsCsv = Files.createTempFile("mart_obs_", ".csv");
        Path tempOrgCsv = Files.createTempFile("mart_org_", ".csv");
        Path vaultDir = Paths.get(vaultsBasePath, "default").toAbsolutePath().normalize();
        Files.createDirectories(vaultDir);
        Path finalMartPath = vaultDir.resolve("data_full.parquet");
        Path tempMartPath = vaultDir.resolve("data_full.tmp.parquet");

        try {
            // Stage 1 & 2: Extract clean observations & org units from PostgreSQL
            String obsQuery = """
                SELECT 
                    dv.organisation_unit_id,
                    CAST(dv.report_date AS VARCHAR) AS report_date,
                    COALESCE(de.period_type_id, 3) AS period_type_id,
                    'elem_' || dv.data_element_id AS element_col,
                    dv.value AS val
                FROM data_value dv
                JOIN data_element de ON dv.data_element_id = de.id
                WHERE dv.value IS NOT NULL AND dv.is_active = true
                """;

            try (BufferedWriter writer = Files.newBufferedWriter(tempObsCsv);
                 CsvWriter csvWriter = CsvWriter.builder().build(writer)) {
                csvWriter.writeRecord(new String[]{"organisation_unit_id", "report_date", "period_type_id", "element_col", "val"});
                jdbcTemplate.query(obsQuery, rs -> {
                    csvWriter.writeRecord(new String[]{
                            String.valueOf(rs.getLong("organisation_unit_id")),
                            rs.getString("report_date"),
                            String.valueOf(rs.getInt("period_type_id")),
                            rs.getString("element_col"),
                            rs.getString("val")
                    });
                });
            }

            String orgQuery = """
                SELECT 
                    ou.id AS facility_id,
                    ou.name AS facility_name,
                    COALESCE(ou.organisation_unit_code, '') AS facility_code,
                    COALESCE(ou.ownership, 'Public') AS ownership,
                    COALESCE(ou.level_of_care, 'Primary') AS level_of_care,
                    COALESCE(ward.name, 'Unknown Ward') AS ward_name,
                    COALESCE(lga.name, 'Unknown LGA') AS lga_name,
                    COALESCE(state.name, 'Bauchi') AS state_name
                FROM organisation_unit ou
                LEFT JOIN organisation_unit ward ON ou.parent_id = ward.id
                LEFT JOIN organisation_unit lga ON ward.parent_id = lga.id
                LEFT JOIN organisation_unit state ON lga.parent_id = state.id
                """;

            try (BufferedWriter writer = Files.newBufferedWriter(tempOrgCsv);
                 CsvWriter csvWriter = CsvWriter.builder().build(writer)) {
                csvWriter.writeRecord(new String[]{
                        "facility_id", "facility_name", "facility_code", "ownership",
                        "level_of_care", "ward_name", "lga_name", "state_name"
                });
                jdbcTemplate.query(orgQuery, rs -> {
                    csvWriter.writeRecord(new String[]{
                            String.valueOf(rs.getLong("facility_id")),
                            rs.getString("facility_name"),
                            rs.getString("facility_code"),
                            rs.getString("ownership"),
                            rs.getString("level_of_care"),
                            rs.getString("ward_name"),
                            rs.getString("lga_name"),
                            rs.getString("state_name")
                    });
                });
            }

            // Stage 3: Dynamic Pivot in DuckDB
            String stage3PivotSql = """
                CREATE OR REPLACE TEMP TABLE mart_data_pivot AS
                PIVOT (
                    SELECT 
                        organisation_unit_id,
                        report_date,
                        CASE 
                            WHEN period_type_id = 3 THEN strftime(TRY_CAST(report_date AS DATE), '%Y%m')
                            WHEN period_type_id = 4 THEN strftime(TRY_CAST(report_date AS DATE), '%Y') || 'Q' || cast(((extract(month from TRY_CAST(report_date AS DATE)) - 1) // 3 + 1) as varchar)
                            WHEN period_type_id = 5 THEN strftime(TRY_CAST(report_date AS DATE), '%Y')
                            ELSE strftime(TRY_CAST(report_date AS DATE), '%Y-%m-%d')
                        END AS period,
                        date_trunc('month', TRY_CAST(report_date AS DATE))::DATE AS period_start,
                        (date_trunc('month', TRY_CAST(report_date AS DATE)) + INTERVAL 1 MONTH - INTERVAL 1 DAY)::DATE AS period_end,
                        element_col,
                        TRY_CAST(val AS DOUBLE) AS val
                    FROM raw_observations
                    WHERE val IS NOT NULL
                )
                ON element_col USING SUM(val)
                GROUP BY organisation_unit_id, report_date, period, period_start, period_end;
                """;

            // Stage 4: Arithmetic Health Indicator Evaluation (Retiring D42!)
            List<IndicatorEntity> activeIndicators = indicatorRepository.findByIsActiveTrue();
            StringBuilder indicatorProjections = new StringBuilder();

            for (IndicatorEntity ind : activeIndicators) {
                try {
                    JsonNode numNode = parseJsonNode(ind.getNumerator());
                    JsonNode denNode = parseJsonNode(ind.getDenominator());
                    Double mult = (ind.getFactor() != null && ind.getFactor() > 0) ? ind.getFactor() : 100.0;

                    String compiledExpr = formulaCompiler.compileIndicatorExpression(numNode, denNode, mult, "elem_");
                    String safeIndName = ind.getName().replace("\"", "");

                    indicatorProjections.append(",\n    ")
                            .append(compiledExpr)
                            .append(" AS \"")
                            .append(safeIndName)
                            .append("\"");
                } catch (Exception e) {
                    log.warn("Skipping indicator {}: compilation error: {}", ind.getName(), e.getMessage());
                }
            }

            String stage4Sql = String.format("""
                CREATE OR REPLACE TEMP TABLE mart_with_indicators AS
                SELECT 
                    p.*%s
                FROM mart_data_pivot p;
                """, indicatorProjections.toString());

            // Stage 5 & 6: Denormalize and Export Atomic Parquet
            String stage5And6Sql = String.format("""
                COPY (
                    SELECT 
                        ou.state_name,
                        ou.lga_name,
                        ou.ward_name,
                        ou.facility_name,
                        ou.facility_code,
                        ou.ownership,
                        ou.level_of_care,
                        ind.period,
                        ind.period_start,
                        ind.period_end,
                        ind.* EXCLUDE (organisation_unit_id, report_date, period, period_start, period_end)
                    FROM mart_with_indicators ind
                    INNER JOIN raw_org_units ou ON ind.organisation_unit_id = ou.facility_id
                ) TO '%s' (FORMAT PARQUET, COMPRESSION ZSTD);
                """, tempMartPath.toAbsolutePath());

            // Execute all stages within a single DuckDB session to ensure temp table visibility and leak-free resource release
            duckDbTemplate.executeInConnection(conn -> {
                try (java.sql.Statement stmt = conn.createStatement()) {
                    stmt.execute(String.format("CREATE OR REPLACE TEMP TABLE raw_observations AS SELECT * FROM read_csv_auto('%s', header=true);", tempObsCsv.toAbsolutePath()));
                    stmt.execute(String.format("CREATE OR REPLACE TEMP TABLE raw_org_units AS SELECT * FROM read_csv_auto('%s', header=true);", tempOrgCsv.toAbsolutePath()));
                    stmt.execute(stage3PivotSql);
                    stmt.execute(stage4Sql);
                    stmt.execute(stage5And6Sql);
                }
                return null;
            });

            // Atomic move to permanent vault path
            Files.move(tempMartPath, finalMartPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);

            String countSql = String.format("SELECT COALESCE(SUM(num_rows), 0)::BIGINT AS total FROM parquet_file_metadata('%s');", finalMartPath.toAbsolutePath());
            Long totalRows = duckDbTemplate.query(countSql, rs -> rs.next() ? rs.getLong("total") : 0L);
            long rows = totalRows != null ? totalRows : 0L;

            // Register/update DatasetEntity for data_full.parquet
            DatasetEntity dataset = datasetRepository.findBySlug("data_full")
                    .orElseGet(() -> {
                        DatasetEntity ds = new DatasetEntity();
                        ds.setName("Facility Analytics Mart");
                        ds.setSlug("data_full");
                        ds.setDescription("Denormalized Master Public Health Facility Mart");
                        ds.setIsPublic(true);
                        ds.setVersionCode("v1");
                        ds.setCreatedBy(currentUserId);
                        ds.setUserId(currentUserId);
                        return ds;
                    });
            dataset.setRows(rows);
            dataset.setFilePath(finalMartPath.toString());
            DatasetEntity saved = datasetRepository.save(dataset);

            DatasetFileEntity fileEntity = datasetFileRepository.findFirstByDatasetIdOrderByCreatedAtDesc(saved.getId())
                    .orElseGet(() -> {
                        DatasetFileEntity f = new DatasetFileEntity();
                        f.setDatasetId(saved.getId());
                        f.setVersionCode("v1");
                        return f;
                    });
            fileEntity.setFilePath(finalMartPath.toString());
            fileEntity.setRows(rows);
            datasetFileRepository.save(fileEntity);

            log.info("Successfully generated Facility Analytics Mart: {} rows at {}", rows, finalMartPath);
            return rows;

        } finally {
            try { Files.deleteIfExists(tempObsCsv); } catch (Exception ignored) {}
            try { Files.deleteIfExists(tempOrgCsv); } catch (Exception ignored) {}
            try { Files.deleteIfExists(tempMartPath); } catch (Exception ignored) {}
        }
    }

    private JsonNode parseJsonNode(Object obj) {
        if (obj == null) return null;
        if (obj instanceof String s) {
            String trimmed = s.trim();
            if (trimmed.isEmpty()) return null;
            try {
                return objectMapper.readTree(trimmed);
            } catch (Exception e) {
                log.warn("Failed to parse indicator formula string as JSON: {}", s);
                return null;
            }
        }
        return objectMapper.valueToTree(obj);
    }
}

