package com.ushdrat.platform.ingestion.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.dto.DatasetDto;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import com.ushdrat.platform.ingestion.dhis.DhisPeriodCalculator;
import com.ushdrat.platform.ingestion.dhis.DhisRestClient;
import com.ushdrat.platform.ingestion.domain.DataElementEntity;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import com.ushdrat.platform.ingestion.repository.DataElementRepository;
import de.siegmar.fastcsv.writer.CsvWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DhisSyncService {

    private static final Logger log = LoggerFactory.getLogger(DhisSyncService.class);

    private final DhisRestClient dhisRestClient;
    private final DhisPeriodCalculator periodCalculator;
    private final BulkFacilityResolver bulkFacilityResolver;
    private final DataElementRepository dataElementRepository;
    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final ParquetMaterializer parquetMaterializer;
    private final ObjectMapper objectMapper;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    public DhisSyncService(
            DhisRestClient dhisRestClient,
            DhisPeriodCalculator periodCalculator,
            BulkFacilityResolver bulkFacilityResolver,
            DataElementRepository dataElementRepository,
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            ParquetMaterializer parquetMaterializer,
            ObjectMapper objectMapper) {
        this.dhisRestClient = dhisRestClient;
        this.periodCalculator = periodCalculator;
        this.bulkFacilityResolver = bulkFacilityResolver;
        this.dataElementRepository = dataElementRepository;
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.parquetMaterializer = parquetMaterializer;
        this.objectMapper = objectMapper;
    }

    public Map<String, Object> login(String baseUrl, String username, String password) {
        RestClient client = dhisRestClient.createClient(baseUrl, username, password);
        try {
            JsonNode response = client.get()
                    .uri("/api/me.json")
                    .retrieve()
                    .body(JsonNode.class);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "success");
            result.put("message", "DHIS2 Authentication Successful");
            if (response != null) {
                result.put("username", response.path("username").asText());
                result.put("name", response.path("name").asText());
            }
            return result;
        } catch (Exception e) {
            log.error("DHIS2 login failed: {}", e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("status", "error");
            error.put("message", "DHIS2 Authentication Failed: " + e.getMessage());
            return error;
        }
    }

    public Map<String, Object> fetchDataStructure(String baseUrl, String username, String password) {
        RestClient client = dhisRestClient.createClient(baseUrl, username, password);
        Map<String, Object> result = new HashMap<>();
        try {
            JsonNode dataElements = client.get()
                    .uri("/api/dataElements.json?paging=false&fields=id,name,code,periodType")
                    .retrieve()
                    .body(JsonNode.class);

            JsonNode orgUnits = client.get()
                    .uri("/api/organisationUnits.json?paging=false&fields=id,name,code,level")
                    .retrieve()
                    .body(JsonNode.class);

            result.put("status", "success");
            result.put("dataElements", dataElements != null ? dataElements.path("dataElements") : Collections.emptyList());
            result.put("organisationUnits", orgUnits != null ? orgUnits.path("organisationUnits") : Collections.emptyList());
            return result;
        } catch (Exception e) {
            log.error("Failed fetching DHIS2 metadata: {}", e.getMessage());
            result.put("status", "error");
            result.put("message", e.getMessage());
            return result;
        }
    }

    @Transactional
    public Map<String, Object> syncNow(JsonNode payload, Long currentUserId) {
        String baseUrl = payload.path("base_url").asText();
        String username = payload.path("username").asText();
        String password = payload.path("password").asText();

        String dx = payload.path("dx").asText(); // comma-separated or dimension
        String pe = payload.path("pe").asText();
        String ou = payload.path("ou").asText();

        RestClient client = dhisRestClient.createClient(baseUrl, username, password);
        String analyticsUri = String.format("/api/analytics.json?dimension=dx:%s&dimension=pe:%s&dimension=ou:%s", dx, pe, ou);

        try {
            JsonNode analyticsData = client.get()
                    .uri(analyticsUri)
                    .retrieve()
                    .body(JsonNode.class);

            if (analyticsData == null || !analyticsData.has("rows")) {
                Map<String, Object> res = new HashMap<>();
                res.put("status", "success");
                res.put("records_synced", 0);
                res.put("message", "No analytics data returned from DHIS2");
                return res;
            }

            JsonNode rows = analyticsData.path("rows");
            List<BulkFacilityResolver.DataValueRecord> records = new ArrayList<>();

            for (JsonNode row : rows) {
                // DHIS2 standard analytics format: [dx, pe, ou, value]
                if (row.size() < 4) continue;
                String dxVal = row.get(0).asText();
                String peVal = row.get(1).asText();
                String ouVal = row.get(2).asText();
                String val = row.get(3).asText();

                Long orgUnitId = bulkFacilityResolver.resolveFacilityId(ouVal);
                if (orgUnitId == null) continue;

                Optional<DataElementEntity> dataElement = dataElementRepository.findByCode(dxVal);
                Long dataElementId = dataElement.map(DataElementEntity::getId).orElse(null);
                if (dataElementId == null) {
                    DataElementEntity newDe = new DataElementEntity();
                    newDe.setName("DHIS2_" + dxVal);
                    newDe.setCode(dxVal);
                    newDe.setIsActive(true);
                    newDe.setCreatedBy(currentUserId);
                    dataElementId = dataElementRepository.save(newDe).getId();
                }

                LocalDate reportDate = parseDhisPeriod(peVal);
                records.add(new BulkFacilityResolver.DataValueRecord(
                        dataElementId,
                        orgUnitId,
                        reportDate,
                        val,
                        currentUserId != null ? currentUserId.toString() : null
                ));
            }

            bulkFacilityResolver.executeBatchUpsert(records);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "success");
            result.put("records_synced", records.size());
            result.put("message", "Synchronized " + records.size() + " data values from DHIS2");
            return result;
        } catch (Exception e) {
            log.error("DHIS2 sync failed: {}", e.getMessage(), e);
            Map<String, Object> error = new HashMap<>();
            error.put("status", "error");
            error.put("message", "Sync failed: " + e.getMessage());
            return error;
        }
    }

    @Transactional
    public DatasetDto createDatasetFromDhis(JsonNode payload, Long currentUserId, Long orgUnitId) throws IOException {
        String baseUrl = payload.path("base_url").asText();
        String username = payload.path("username").asText();
        String password = payload.path("password").asText();
        String datasetName = payload.path("name").asText(payload.path("dataset_name").asText("DHIS2 Ingested Dataset"));
        String dx = payload.path("dx").asText();
        String pe = payload.path("pe").asText();
        String ou = payload.path("ou").asText();

        RestClient client = dhisRestClient.createClient(baseUrl, username, password);
        String analyticsUri = String.format("/api/analytics.json?dimension=dx:%s&dimension=pe:%s&dimension=ou:%s", dx, pe, ou);

        JsonNode analyticsData = client.get().uri(analyticsUri).retrieve().body(JsonNode.class);

        Path tempCsv = Files.createTempFile("dhis2_ingest_", ".csv");
        try {
            try (BufferedWriter writer = Files.newBufferedWriter(tempCsv);
                 CsvWriter csvWriter = CsvWriter.builder().build(writer)) {

                csvWriter.writeRecord(new String[]{"data_element", "period", "organisation_unit", "value"});

                if (analyticsData != null && analyticsData.has("rows")) {
                    for (JsonNode row : analyticsData.path("rows")) {
                        if (row.size() >= 4) {
                            csvWriter.writeRecord(new String[]{
                                    row.get(0).asText(),
                                    row.get(1).asText(),
                                    row.get(2).asText(),
                                    row.get(3).asText()
                            });
                        }
                    }
                }
            }

            String slug = datasetName.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
            if (slug.isBlank()) slug = "dhis2-dataset-" + System.currentTimeMillis();

            Path vaultDir = Paths.get(vaultsBasePath, "default").toAbsolutePath().normalize();
            Files.createDirectories(vaultDir);
            Path finalParquetPath = vaultDir.resolve(slug + ".parquet");

            ParquetMaterializer.MaterializationResult matResult = parquetMaterializer.materializeToParquet(tempCsv, finalParquetPath);

            DatasetEntity dataset = new DatasetEntity();
            dataset.setName(datasetName);
            dataset.setSlug(slug);
            dataset.setDescription("DHIS2 Synced Analytics Dataset");
            dataset.setCreatedBy(currentUserId);
            dataset.setUserId(currentUserId);
            dataset.setIsPublic(false);
            dataset.setVersionCode("v1");
            dataset.setRows(matResult.rowCount());
            dataset.setFilePath(finalParquetPath.toString());
            dataset.setExtras(payload.toString());
            DatasetEntity saved = datasetRepository.save(dataset);

            DatasetFileEntity fileEntity = new DatasetFileEntity();
            fileEntity.setDatasetId(saved.getId());
            fileEntity.setFilePath(finalParquetPath.toString());
            fileEntity.setVersionCode("v1");
            fileEntity.setRows(matResult.rowCount());
            datasetFileRepository.save(fileEntity);

            return new DatasetDto(
                    saved.getId(),
                    saved.getName(),
                    saved.getDescription(),
                    saved.getIsPublic(),
                    saved.getCreatedAt() != null ? saved.getCreatedAt().toString() : null,
                    saved.getUpdatedAt() != null ? saved.getUpdatedAt().toString() : null,
                    saved.getUserId(),
                    saved.getCategoryId(),
                    null,
                    saved.getSource(),
                    saved.getSlug(),
                    saved.getUid(),
                    saved.getConnectionId(),
                    saved.getTableName(),
                    saved.getDataSourceTypeId(),
                    null,
                    saved.getExtras(),
                    "v1",
                    matResult.rowCount()
            );

        } finally {
            try { Files.deleteIfExists(tempCsv); } catch (Exception ignored) {}
        }
    }

    private LocalDate parseDhisPeriod(String pe) {
        if (pe == null || pe.isBlank()) return LocalDate.now().withDayOfMonth(1);
        try {
            if (pe.length() == 6 && Character.isDigit(pe.charAt(0))) {
                // e.g. 202401
                int year = Integer.parseInt(pe.substring(0, 4));
                int month = Integer.parseInt(pe.substring(4, 6));
                return LocalDate.of(year, month, 1);
            } else if (pe.length() == 4) {
                // e.g. 2024
                return LocalDate.of(Integer.parseInt(pe), 1, 1);
            }
        } catch (Exception ignored) {}
        return LocalDate.now().withDayOfMonth(1);
    }
}
