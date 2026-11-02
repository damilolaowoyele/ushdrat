package com.ushdrat.platform.common.bootstrap;

import com.ushdrat.platform.catalog.domain.AppLookupEntity;
import com.ushdrat.platform.catalog.domain.CategoryEntity;
import com.ushdrat.platform.catalog.domain.DataTypeEntity;
import com.ushdrat.platform.catalog.repository.AppLookupRepository;
import com.ushdrat.platform.catalog.repository.CategoryRepository;
import com.ushdrat.platform.catalog.repository.DataTypeRepository;
import com.ushdrat.platform.common.crypto.WerkzeugScryptPasswordEncoder;
import com.ushdrat.platform.identity.domain.*;
import com.ushdrat.platform.identity.repository.*;
import com.ushdrat.platform.ingestion.domain.*;
import com.ushdrat.platform.ingestion.repository.*;
import com.ushdrat.platform.ingestion.service.BulkFacilityResolver;
import com.ushdrat.platform.scheduler.domain.ScheduledJobEntity;
import com.ushdrat.platform.scheduler.repository.ScheduledJobRepository;
import de.siegmar.fastcsv.reader.CsvReader;
import de.siegmar.fastcsv.reader.CsvRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Component
@Order(1)
public class PlatformBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PlatformBootstrapRunner.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final OrganisationRepository organisationRepository;
    private final TeamRepository teamRepository;
    private final TeamUserRepository teamUserRepository;
    private final AppLookupRepository appLookupRepository;
    private final CategoryRepository categoryRepository;
    private final DataTypeRepository dataTypeRepository;
    private final PeriodTypeRepository periodTypeRepository;
    private final OrgUnitLevelRepository orgUnitLevelRepository;
    private final OrgUnitAttributeRepository orgUnitAttributeRepository;
    private final OrganisationMappingRepository organisationMappingRepository;
    private final OrganisationUnitRepository organisationUnitRepository;
    private final ScheduledJobRepository scheduledJobRepository;
    private final WerkzeugScryptPasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final BulkFacilityResolver bulkFacilityResolver;

    public PlatformBootstrapRunner(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserRoleRepository userRoleRepository,
            OrganisationRepository organisationRepository,
            TeamRepository teamRepository,
            TeamUserRepository teamUserRepository,
            AppLookupRepository appLookupRepository,
            CategoryRepository categoryRepository,
            DataTypeRepository dataTypeRepository,
            PeriodTypeRepository periodTypeRepository,
            OrgUnitLevelRepository orgUnitLevelRepository,
            OrgUnitAttributeRepository orgUnitAttributeRepository,
            OrganisationMappingRepository organisationMappingRepository,
            OrganisationUnitRepository organisationUnitRepository,
            ScheduledJobRepository scheduledJobRepository,
            WerkzeugScryptPasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate,
            BulkFacilityResolver bulkFacilityResolver) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
        this.organisationRepository = organisationRepository;
        this.teamRepository = teamRepository;
        this.teamUserRepository = teamUserRepository;
        this.appLookupRepository = appLookupRepository;
        this.categoryRepository = categoryRepository;
        this.dataTypeRepository = dataTypeRepository;
        this.periodTypeRepository = periodTypeRepository;
        this.orgUnitLevelRepository = orgUnitLevelRepository;
        this.orgUnitAttributeRepository = orgUnitAttributeRepository;
        this.organisationMappingRepository = organisationMappingRepository;
        this.organisationUnitRepository = organisationUnitRepository;
        this.scheduledJobRepository = scheduledJobRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
        this.bulkFacilityResolver = bulkFacilityResolver;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("Executing USHDRAT PlatformBootstrapRunner (Deterministic Idempotent Seeding)...");
        seedOrder1Identity();
        seedOrder2LookupsAndCategories();
        seedOrder3HealthMetadata();
        seedOrder4ScheduledTasks();
        log.info("USHDRAT PlatformBootstrapRunner completed successfully.");
    }

    private void seedOrder1Identity() {
        // 1. Roles
        RoleEntity adminRole = roleRepository.findByName("admin")
                .orElseGet(
                        () -> roleRepository.save(new RoleEntity("admin", "Superuser Administrator with Full Access")));
        RoleEntity userRole = roleRepository.findByName("user")
                .orElseGet(() -> roleRepository.save(new RoleEntity("user", "Standard Platform User")));

        // 2. Default Administrator
        String adminEmail = "admin@repository.com";
        UserEntity adminUser = userRepository.findByEmail(adminEmail).orElseGet(() -> {
            String scryptHash = passwordEncoder.encode("admin");
            UserEntity user = new UserEntity(adminEmail, "admin", scryptHash, "Platform", "Administrator");
            return userRepository.save(user);
        });

        // 3. User Role mapping
        if (!userRoleRepository.existsByUserIdAndRoleId(adminUser.getId(), adminRole.getId())) {
            userRoleRepository.save(new UserRoleEntity(adminUser.getId(), adminRole.getId()));
        }

        // 4. Organisation
        OrganisationEntity defaultOrg = organisationRepository.findByName("Health Commission")
                .orElseGet(() -> organisationRepository.save(
                        new OrganisationEntity("Health Commission", "State Health Commission & Data Repository")));

        // 5. Default Team
        teamRepository.findByNameAndOrganisationId("Default", defaultOrg.getId())
                .orElseGet(() -> {
                    TeamEntity team = teamRepository.save(new TeamEntity(defaultOrg.getId(), "Default",
                            "Default Primary Collaboration Team", adminUser.getId()));
                    teamUserRepository.save(new TeamUserEntity(team.getId(), adminUser.getId(), 1)); // 1=Admin
                    return team;
                });
    }

    private void seedOrder2LookupsAndCategories() {
        // AppLookup: Preserved IDs (REQ-SEED-02)
        seedLookupIfMissing(1L, "db_status", "Active");
        seedLookupIfMissing(2L, "db_status", "Inactive");
        seedLookupIfMissing(3L, "db_type", "PostgreSQL");
        seedLookupIfMissing(4L, "db_type", "MySQL");
        seedLookupIfMissing(5L, "db_type", "SQLite");
        seedLookupIfMissing(6L, "db_type", "MSSQL");

        seedLookupIfMissing(33L, "data_source_type", "File");
        seedLookupIfMissing(34L, "data_source_type", "Database");
        seedLookupIfMissing(35L, "data_source_type", "DHIS2");
        seedLookupIfMissing(36L, "data_source_type", "API");
        seedLookupIfMissing(37L, "data_source_type", "Cloud");
        seedLookupIfMissing(38L, "data_source_type", "Devices");

        // Categories (REQ-SEED-03)
        List<String> categories = List.of(
                "Health & Demographics",
                "Clinical Care & Inpatient Services",
                "Maternal, Newborn & Child Health (MNCH)",
                "Infectious & Communicable Diseases",
                "Health Systems, Human Resources & Financing",
                "Pharmaceuticals & Supply Chain Management",
                "Immunization & Vaccine-Preventable Diseases");
        for (String cat : categories) {
            if (!categoryRepository.existsByName(cat)) {
                categoryRepository.save(new CategoryEntity(cat, "Public Health Domain: " + cat));
            }
        }

        // DataTypes
        List<String> dataTypes = List.of("Integer", "Decimal", "String", "Text", "Date", "DateTime", "Boolean", "JSON",
                "Binary");
        for (String dt : dataTypes) {
            if (!dataTypeRepository.existsByName(dt)) {
                dataTypeRepository.save(new DataTypeEntity(dt));
            }
        }
    }

    private void seedLookupIfMissing(Long id, String category, String value) {
        if (!appLookupRepository.existsById(id)) {
            appLookupRepository.save(new AppLookupEntity(id, category, value, true));
        }
    }

    private void seedOrder3HealthMetadata() {
        // Period Types (1=Daily, 2=Weekly, 3=Monthly, 4=Quarterly, 5=Yearly,
        // 6=SixMonthly, 7=Bimonthly)
        seedPeriodTypeIfMissing(1L, "Daily");
        seedPeriodTypeIfMissing(2L, "Weekly");
        seedPeriodTypeIfMissing(3L, "Monthly");
        seedPeriodTypeIfMissing(4L, "Quarterly");
        seedPeriodTypeIfMissing(5L, "Yearly");
        seedPeriodTypeIfMissing(6L, "SixMonthly");
        seedPeriodTypeIfMissing(7L, "Bimonthly");

        // Org Unit Levels (1=State, 2=LGA, 3=Ward, 4=Facility)
        seedOrgLevelIfMissing(1L, "State", 1);
        seedOrgLevelIfMissing(2L, "LGA", 2);
        seedOrgLevelIfMissing(3L, "Ward", 3);
        seedOrgLevelIfMissing(4L, "Facility", 4);

        // Org Unit Attributes (1=Ownership, 2=Facility Type)
        if (!orgUnitAttributeRepository.existsById(1L)) {
            orgUnitAttributeRepository.save(new OrgUnitAttributeEntity(1L, "Ownership"));
        }
        if (!orgUnitAttributeRepository.existsById(2L)) {
            orgUnitAttributeRepository.save(new OrgUnitAttributeEntity(2L, "Facility Type"));
        }

        // Seed 844 Bauchi Organisation Hierarchy rows if empty (REQ-SEED-04)
        seedBauchiOrganisationHierarchy();

        // Organisation Mappings (REQ-SEED-04)
        String nhdarsColDefs = "[{\"name\":\"master_hf_id\",\"data_type\":\"BIGINT\"},{\"name\":\"master_hf_name\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_lga\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_ward\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_level_of_care\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_ownership\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset3_state\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset3_lga\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset3_ward\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset3_facility\",\"data_type\":\"VARCHAR\"}]";

        String nhmisColDefs = "[{\"name\":\"master_hf_id\",\"data_type\":\"BIGINT\"},{\"name\":\"master_hf_name\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_lga\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_ward\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_level_of_care\",\"data_type\":\"VARCHAR\"},{\"name\":\"master_ownership\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset4_orgunitlevel1\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset4_orgunitlevel2\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset4_orgunitlevel3\",\"data_type\":\"VARCHAR\"},{\"name\":\"dataset4_orgunitlevel4\",\"data_type\":\"VARCHAR\"},{\"name\":\"dhis2_uid\",\"data_type\":\"VARCHAR\"}]";

        organisationMappingRepository.findByName("NHDARS HIV Facility Crosswalk").ifPresentOrElse(
                m -> {
                    m.setColumnDefinitions(nhdarsColDefs);
                    organisationMappingRepository.save(m);
                },
                () -> organisationMappingRepository.save(new OrganisationMappingEntity(
                        "NHDARS HIV Facility Crosswalk",
                        "nhdars_hiv_matched_facility_list.parquet",
                        nhdarsColDefs))
        );

        organisationMappingRepository.findByName("NHMIS DHIS2 Facility Crosswalk").ifPresentOrElse(
                m -> {
                    m.setColumnDefinitions(nhmisColDefs);
                    organisationMappingRepository.save(m);
                },
                () -> organisationMappingRepository.save(new OrganisationMappingEntity(
                        "NHMIS DHIS2 Facility Crosswalk",
                        "nhmis_dhis2_matched_facility_list.parquet",
                        nhmisColDefs))
        );
    }

    private void seedBauchiOrganisationHierarchy() {
        if (organisationUnitRepository.count() > 0) {
            log.info("Organisation units already seeded (count={}). Skipping.", organisationUnitRepository.count());
            return;
        }

        log.info("Seeding 844 Bauchi OrganisationUnit records from bauchi_organisation_hierarchy.csv (REQ-SEED-04)...");
        InputStream is = getClass().getResourceAsStream("/seed/bauchi_organisation_hierarchy.csv");
        if (is == null) {
            Path fallbackPath = Paths.get("../backend/app/uploads/bauchi_organisation_hierarchy.csv");
            if (Files.exists(fallbackPath)) {
                try {
                    is = Files.newInputStream(fallbackPath);
                } catch (IOException ignored) {}
            }
        }

        if (is == null) {
            log.warn("bauchi_organisation_hierarchy.csv could not be found on classpath or filesystem!");
            return;
        }

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
             CsvReader<CsvRecord> csvReader = CsvReader.builder().ofCsvRecord(reader)) {

            String insertSql = """
                INSERT INTO organisation_unit (
                    id, name, description, parent_id, level, ownership, level_of_care, 
                    organisation_unit_code, is_active, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, true, NOW(), NOW())
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    description = EXCLUDED.description,
                    parent_id = EXCLUDED.parent_id,
                    level = EXCLUDED.level,
                    ownership = EXCLUDED.ownership,
                    level_of_care = EXCLUDED.level_of_care,
                    organisation_unit_code = EXCLUDED.organisation_unit_code;
                """;

            List<Object[]> batchArgs = new ArrayList<>();
            boolean isHeader = true;

            for (CsvRecord record : csvReader) {
                if (isHeader) {
                    isHeader = false;
                    continue;
                }
                if (record.getFieldCount() < 8) continue;

                Long id = parseLongOrNull(record.getField(0));
                String name = record.getField(1);
                String desc = record.getField(2);
                Long parentId = parseLongOrNull(record.getField(3));
                Long level = parseLongOrNull(record.getField(4));
                String ownership = record.getField(5);
                String levelOfCare = record.getField(6);
                String orgCode = record.getField(7);

                batchArgs.add(new Object[]{
                        id,
                        name != null && !name.isBlank() ? name.trim() : "Unknown",
                        desc != null && !desc.isBlank() ? desc.trim() : null,
                        parentId,
                        level != null ? level : 4L,
                        ownership != null && !ownership.isBlank() ? ownership.trim() : null,
                        levelOfCare != null && !levelOfCare.isBlank() ? levelOfCare.trim() : null,
                        orgCode != null && !orgCode.isBlank() ? orgCode.trim() : null
                });
            }

            if (!batchArgs.isEmpty()) {
                jdbcTemplate.batchUpdate(insertSql, batchArgs);

                try {
                    jdbcTemplate.execute("SELECT setval(pg_get_serial_sequence('organisation_unit', 'id'), COALESCE((SELECT MAX(id) FROM organisation_unit), 1));");
                } catch (Exception e) {
                    log.debug("Sequence reset skipped or unsupported: {}", e.getMessage());
                }

                bulkFacilityResolver.refreshCache(organisationUnitRepository);
                log.info("Successfully seeded {} organisation unit records into PostgreSQL.", batchArgs.size());
            }
        } catch (Exception e) {
            log.error("Failed to seed bauchi organisation hierarchy: {}", e.getMessage(), e);
        }
    }

    private static Long parseLongOrNull(String val) {
        if (val == null || val.isBlank()) return null;
        try {
            return Long.parseLong(val.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private void seedPeriodTypeIfMissing(Long id, String name) {
        if (!periodTypeRepository.existsById(id)) {
            periodTypeRepository.save(new PeriodTypeEntity(id, name));
        }
    }

    private void seedOrgLevelIfMissing(Long id, String name, int level) {
        if (!orgUnitLevelRepository.existsById(id)) {
            orgUnitLevelRepository.save(new OrgUnitLevelEntity(id, name, level));
        }
    }

    private void seedOrder4ScheduledTasks() {
        if (!scheduledJobRepository.existsByTaskName("Data Refresh [Daily]")) {
            ScheduledJobEntity job = new ScheduledJobEntity(
                    "Data Refresh [Daily]",
                    "cron",
                    "0 0 8 * * ?", // Daily at 08:00 UTC
                    true);
            job.setScheduleConfig("{\"action\":\"run_analytics_table\"}");
            scheduledJobRepository.save(job);
        }
    }
}
