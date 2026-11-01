package com.ushdrat.platform.ingestion.service;

import com.ushdrat.platform.ingestion.repository.OrganisationUnitRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BulkFacilityResolver {

    private final JdbcTemplate jdbcTemplate;
    private final Map<String, Long> orgUnitCodeToIdCache = new ConcurrentHashMap<>();

    public record DataValueRecord(
            Long dataElementId,
            Long organisationUnitId,
            LocalDate reportDate,
            String value,
            String createdBy
    ) {}

    public BulkFacilityResolver(JdbcTemplate jdbcTemplate, OrganisationUnitRepository orgUnitRepo) {
        this.jdbcTemplate = jdbcTemplate;
        orgUnitRepo.findAll().forEach(ou -> {
            if (ou.getCode() != null) {
                orgUnitCodeToIdCache.put(ou.getCode(), ou.getId());
            }
        });
    }

    public Long resolveFacilityId(String orgUnitCode) {
        if (orgUnitCode == null) return null;
        return orgUnitCodeToIdCache.get(orgUnitCode);
    }

    public void putFacility(String code, Long id) {
        if (code != null && id != null) {
            orgUnitCodeToIdCache.put(code, id);
        }
    }

    public int getCacheSize() {
        return orgUnitCodeToIdCache.size();
    }

    @Transactional
    public void executeBatchUpsert(List<DataValueRecord> records) {
        if (records == null || records.isEmpty()) return;

        String sql = """
            INSERT INTO data_value (
                data_element_id, organisation_unit_id, report_date, 
                value, is_active, created_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, true, ?, NOW(), NOW())
            ON CONFLICT (data_element_id, organisation_unit_id, report_date)
            DO UPDATE SET 
                value = EXCLUDED.value,
                updated_at = NOW();
            """;

        jdbcTemplate.batchUpdate(sql, records, 1000, (ps, record) -> {
            ps.setLong(1, record.dataElementId());
            ps.setLong(2, record.organisationUnitId());
            ps.setDate(3, java.sql.Date.valueOf(record.reportDate()));
            ps.setString(4, record.value());
            if (record.createdBy() != null) {
                try {
                    ps.setLong(5, Long.parseLong(record.createdBy()));
                } catch (NumberFormatException e) {
                    ps.setNull(5, java.sql.Types.BIGINT);
                }
            } else {
                ps.setNull(5, java.sql.Types.BIGINT);
            }
        });
    }
}

