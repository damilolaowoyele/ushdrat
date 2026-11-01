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

    public int unpivotAndHarmonize(
            Path stagingParquetPath,
            Path crosswalkParquetPath,
            List<String> dimensionColumns,
            Long currentUserId) {

        log.info("Starting wide-to-long UNPIVOT ETL on {}", stagingParquetPath);

        // Preload existing DataElements into cache
        dataElementRepository.findAll().forEach(de -> {
            if (de.getName() != null) dataElementCache.put(de.getName().toLowerCase().trim(), de.getId());
            if (de.getCode() != null) dataElementCache.put(de.getCode().toLowerCase().trim(), de.getId());
        });

        String excludeCols = String.join(", ", dimensionColumns.stream().map(c -> "\"" + c + "\"").toList());
        boolean hasCrosswalk = crosswalkParquetPath != null && Files.exists(crosswalkParquetPath);

        String unpivotQuery;
        if (hasCrosswalk) {
            unpivotQuery = String.format("""
                SELECT 
                    COALESCE(b.standard_org_unit_code, unpivoted.facility_code, unpivoted.facility_name) AS org_code,
                    unpivoted.raw_period,
                    unpivoted.indicator_name,
                    TRY_CAST(unpivoted.observation_value AS VARCHAR) AS raw_val
                FROM (
                    UNPIVOT read_parquet('%s')
                    ON COLUMNS(* EXCLUDE (%s))
                    INTO
                        NAME raw_period
                        VALUE observation_value
                ) unpivoted
                LEFT JOIN read_parquet('%s') b
                    ON lower(trim(unpivoted.facility_name)) = lower(trim(b.source_facility_name))
                WHERE unpivoted.observation_value IS NOT NULL;
                """,
                    stagingParquetPath.toAbsolutePath(),
                    excludeCols,
                    crosswalkParquetPath.toAbsolutePath()
            );
        } else {
            unpivotQuery = String.format("""
                SELECT 
                    COALESCE(facility_code, facility_name) AS org_code,
                    raw_period,
                    indicator_name,
                    TRY_CAST(observation_value AS VARCHAR) AS raw_val
                FROM (
                    UNPIVOT read_parquet('%s')
                    ON COLUMNS(* EXCLUDE (%s))
                    INTO
                        NAME raw_period
                        VALUE observation_value
                ) unpivoted
                WHERE observation_value IS NOT NULL;
                """,
                    stagingParquetPath.toAbsolutePath(),
                    excludeCols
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
                    // Try case-insensitive or clean code lookup
                    orgUnitId = bulkFacilityResolver.resolveFacilityId(orgCode.trim().toUpperCase());
                }
                if (orgUnitId == null) {
                    continue; // Unmapped facility
                }

                Long dataElementId = resolveOrProvisionDataElement(indicatorName, currentUserId);
                LocalDate reportDate = parseFlexibleDate(rawPeriod);

                recordsToUpsert.add(new BulkFacilityResolver.DataValueRecord(
                        dataElementId,
                        orgUnitId,
                        reportDate,
                        rawVal.trim(),
                        currentUserId != null ? currentUserId.toString() : null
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

