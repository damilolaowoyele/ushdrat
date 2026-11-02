package com.ushdrat.platform.ingestion.etl;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.ingestion.domain.DataElementEntity;
import com.ushdrat.platform.ingestion.repository.DataElementRepository;
import com.ushdrat.platform.ingestion.service.BulkFacilityResolver;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
import java.time.temporal.ChronoField;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DuckDbUnpivotEtlService {

    private static final Logger log = LoggerFactory.getLogger(DuckDbUnpivotEtlService.class);

    private final DuckDbTemplate duckDbTemplate;
    private final BulkFacilityResolver bulkFacilityResolver;
    private final DataElementRepository dataElementRepository;

    private final Map<String, Long> dataElementCache = new ConcurrentHashMap<>();

    private static final DateTimeFormatter FLEXIBLE_DATE_FORMATTER = new DateTimeFormatterBuilder()
            .appendOptional(DateTimeFormatter.ofPattern("yyyy-MM-dd"))
            .appendOptional(DateTimeFormatter.ofPattern("yyyy-MM"))
            .appendOptional(DateTimeFormatter.ofPattern("yyyyMM"))
            .appendOptional(DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH))
            .appendOptional(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH))
            .appendOptional(DateTimeFormatter.ofPattern("MMM-yy", Locale.ENGLISH))
            .appendOptional(DateTimeFormatter.ofPattern("MMM-yyyy", Locale.ENGLISH))
            .parseDefaulting(ChronoField.DAY_OF_MONTH, 1)
            .toFormatter();

    public DuckDbUnpivotEtlService(
            DuckDbTemplate duckDbTemplate,
            BulkFacilityResolver bulkFacilityResolver,
            DataElementRepository dataElementRepository) {
        this.duckDbTemplate = duckDbTemplate;
        this.bulkFacilityResolver = bulkFacilityResolver;
        this.dataElementRepository = dataElementRepository;
    }

    public record ValueColumnMapping(String sourceColumnName, Long dataElementId) {}

    public record HarmonizeRequest(
            Path stagingParquetPath,
            Path crosswalkParquetPath,
            String dataFileOrgColumn,
            String mappingOrgColumn,
            String masterFacilityIdColumn,
            String periodColumn,
            List<ValueColumnMapping> mappings,
            List<String> dimensionColumns,
            Long currentUserId
    ) {}

    public int unpivotAndHarmonize(
            Path stagingParquetPath,
            Path crosswalkParquetPath,
            List<String> dimensionColumns,
            Long currentUserId) {
        return unpivotAndHarmonize(new HarmonizeRequest(
                stagingParquetPath,
                crosswalkParquetPath,
                "facility_code",
                "dhis2_uid",
                "master_hf_id",
                "period",
                Collections.emptyList(),
                dimensionColumns,
                currentUserId
        ));
    }

    public int unpivotAndHarmonize(HarmonizeRequest request) {
        log.info("Starting wide-to-long UNPIVOT ETL on {}", request.stagingParquetPath());

        // Preload existing DataElements into cache
        dataElementRepository.findAll().forEach(de -> {
            if (de.getName() != null) dataElementCache.put(de.getName().toLowerCase().trim(), de.getId());
            if (de.getCode() != null) dataElementCache.put(de.getCode().toLowerCase().trim(), de.getId());
        });

        Map<String, Long> mappedElementIds = new HashMap<>();
        if (request.mappings() != null && !request.mappings().isEmpty()) {
            for (ValueColumnMapping m : request.mappings()) {
                if (m.sourceColumnName() == null || m.sourceColumnName().isBlank()) continue;
                Long deId = m.dataElementId();
                if (deId == null || deId <= 0) {
                    deId = resolveOrProvisionDataElement(m.sourceColumnName(), request.currentUserId());
                }
                mappedElementIds.put(m.sourceColumnName().toLowerCase().trim(), deId);
            }
        }

        boolean hasCrosswalk = request.crosswalkParquetPath() != null && Files.exists(request.crosswalkParquetPath());
        String dataFileOrg = (request.dataFileOrgColumn() != null && !request.dataFileOrgColumn().isBlank()) ? request.dataFileOrgColumn() : "facility_code";
        String mappingOrg = (request.mappingOrgColumn() != null && !request.mappingOrgColumn().isBlank()) ? request.mappingOrgColumn() : "dhis2_uid";
        String masterFac = (request.masterFacilityIdColumn() != null && !request.masterFacilityIdColumn().isBlank()) ? request.masterFacilityIdColumn() : "master_hf_id";
        String periodCol = (request.periodColumn() != null && !request.periodColumn().isBlank()) ? request.periodColumn() : "period";

        String onClause;
        if (!mappedElementIds.isEmpty()) {
            List<String> quotedCols = request.mappings().stream()
                    .map(m -> "\"" + m.sourceColumnName().replace("\"", "\"\"") + "\"")
                    .toList();
            onClause = String.join(", ", quotedCols);
        } else {
            List<String> dims = (request.dimensionColumns() != null && !request.dimensionColumns().isEmpty())
                    ? request.dimensionColumns()
                    : List.of("facility_name", "facility", "state", "lga", "ward", "organisation_unit_code", "facility_code");
            String excludeCols = String.join(", ", dims.stream().map(c -> "\"" + c.replace("\"", "\"\"") + "\"").toList());
            onClause = "COLUMNS(* EXCLUDE (" + excludeCols + "))";
        }

        String unpivotQuery;
        if (hasCrosswalk) {
            unpivotQuery = String.format("""
                SELECT 
                    COALESCE(cast(m."%s" as varchar), cast(unpivoted."%s" as varchar)) AS org_code,
                    cast(unpivoted."%s" as varchar) AS raw_period,
                    unpivoted.indicator_name,
                    TRY_CAST(unpivoted.observation_value AS VARCHAR) AS raw_val
                FROM (
                    UNPIVOT read_parquet('%s')
                    ON %s
                    INTO
                        NAME indicator_name
                        VALUE observation_value
                ) unpivoted
                LEFT JOIN read_parquet('%s') m
                    ON lower(trim(cast(unpivoted."%s" as varchar))) = lower(trim(cast(m."%s" as varchar)))
                WHERE unpivoted.observation_value IS NOT NULL;
                """,
                    masterFac, dataFileOrg,
                    periodCol,
                    request.stagingParquetPath().toAbsolutePath(),
                    onClause,
                    request.crosswalkParquetPath().toAbsolutePath(),
                    dataFileOrg, mappingOrg
            );
        } else {
            unpivotQuery = String.format("""
                SELECT 
                    cast(unpivoted."%s" as varchar) AS org_code,
                    cast(unpivoted."%s" as varchar) AS raw_period,
                    unpivoted.indicator_name,
                    TRY_CAST(unpivoted.observation_value AS VARCHAR) AS raw_val
                FROM (
                    UNPIVOT read_parquet('%s')
                    ON %s
                    INTO
                        NAME indicator_name
                        VALUE observation_value
                ) unpivoted
                WHERE unpivoted.observation_value IS NOT NULL;
                """,
                    dataFileOrg,
                    periodCol,
                    request.stagingParquetPath().toAbsolutePath(),
                    onClause
            );
        }

        List<BulkFacilityResolver.DataValueRecord> recordsToUpsert = new ArrayList<>();

        duckDbTemplate.query(unpivotQuery, rs -> {
            while (rs.next()) {
                String orgCode = rs.getString("org_code");
                String rawPeriod = rs.getString("raw_period");
                String indicatorName = rs.getString("indicator_name");
                String rawVal = rs.getString("raw_val");

                if (orgCode == null || indicatorName == null || rawVal == null) continue;

                Long orgUnitId = bulkFacilityResolver.resolveFacilityId(orgCode.trim());
                if (orgUnitId == null) {
                    orgUnitId = bulkFacilityResolver.resolveFacilityId(orgCode.trim().toUpperCase());
                }
                if (orgUnitId == null) {
                    continue; // Unmapped facility
                }

                Long dataElementId = mappedElementIds.get(indicatorName.toLowerCase().trim());
                if (dataElementId == null) {
                    dataElementId = resolveOrProvisionDataElement(indicatorName, request.currentUserId());
                }

                LocalDate reportDate = parseFlexibleDate(rawPeriod);

                recordsToUpsert.add(new BulkFacilityResolver.DataValueRecord(
                        dataElementId,
                        orgUnitId,
                        reportDate,
                        rawVal.trim(),
                        request.currentUserId() != null ? request.currentUserId().toString() : null
                ));
            }
            return null;
        });

        bulkFacilityResolver.executeBatchUpsert(recordsToUpsert);
        log.info("Completed wide-to-long UNPIVOT ETL: {} observation records inserted/updated", recordsToUpsert.size());
        return recordsToUpsert.size();
    }

    private Long resolveOrProvisionDataElement(String name, Long currentUserId) {
        String key = name.toLowerCase().trim();
        Long cachedId = dataElementCache.get(key);
        if (cachedId != null) return cachedId;

        Optional<DataElementEntity> existing = dataElementRepository.findByNameIgnoreCase(name.trim());
        if (existing.isPresent()) {
            dataElementCache.put(key, existing.get().getId());
            return existing.get().getId();
        }

        // Auto-provision
        DataElementEntity de = new DataElementEntity();
        de.setName(name.trim());
        de.setCode(name.trim().toLowerCase().replaceAll("[^a-z0-9_]+", "_"));
        de.setIsActive(true);
        de.setCreatedBy(currentUserId);
        DataElementEntity saved = dataElementRepository.save(de);
        dataElementCache.put(key, saved.getId());
        return saved.getId();
    }

    public static LocalDate parseFlexibleDate(String raw) {
        if (raw == null || raw.isBlank()) return LocalDate.now().withDayOfMonth(1);
        String cleaned = raw.trim();
        try {
            return LocalDate.parse(cleaned, FLEXIBLE_DATE_FORMATTER);
        } catch (Exception ignored) {}

        // Fallback: extract year and month manually
        try {
            if (cleaned.length() >= 6 && Character.isDigit(cleaned.charAt(0))) {
                int year = Integer.parseInt(cleaned.substring(0, 4));
                int month = Integer.parseInt(cleaned.substring(4, 6));
                return LocalDate.of(year, month, 1);
            }
        } catch (Exception ignored) {}

        return LocalDate.now().withDayOfMonth(1);
    }
}

