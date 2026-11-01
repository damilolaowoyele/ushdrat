package com.ushdrat.platform.ingestion.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.domain.OrganisationMappingEntity;
import com.ushdrat.platform.ingestion.etl.DuckDbUnpivotEtlService;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import com.ushdrat.platform.ingestion.repository.OrganisationMappingRepository;
import com.ushdrat.platform.ingestion.service.FileIngestionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/api/v1/file-datasource")
public class FileDatasourceController {

    private static final Logger log = LoggerFactory.getLogger(FileDatasourceController.class);

    private final FileIngestionService fileIngestionService;
    private final ParquetMaterializer parquetMaterializer;
    private final DuckDbUnpivotEtlService unpivotEtlService;
    private final OrganisationMappingRepository mappingRepository;
    private final ObjectMapper objectMapper;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    public FileDatasourceController(
            FileIngestionService fileIngestionService,
            ParquetMaterializer parquetMaterializer,
            DuckDbUnpivotEtlService unpivotEtlService,
            OrganisationMappingRepository mappingRepository,
            ObjectMapper objectMapper) {
        this.fileIngestionService = fileIngestionService;
        this.parquetMaterializer = parquetMaterializer;
        this.unpivotEtlService = unpivotEtlService;
        this.mappingRepository = mappingRepository;
        this.objectMapper = objectMapper;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam("json") String jsonStr,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "sheet_name", required = false) String sheetName,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws IOException {

        JsonNode jsonNode = objectMapper.readTree(jsonStr);

        // Stage file and materialize to temporary Parquet
        Path stagedFile = fileIngestionService.stageUploadedFile(file);
        Path tempStagingParquet = Files.createTempFile("etl_stage_", ".parquet");

        try {
            parquetMaterializer.materializeToParquet(stagedFile, tempStagingParquet);

            // Locate crosswalk file if mapping_id specified
            Path crosswalkParquet = null;
            long mappingId = jsonNode.path("mapping_id").asLong(jsonNode.path("organisation_mapping_id").asLong(0L));
            if (mappingId > 0) {
                Optional<OrganisationMappingEntity> mappingOpt = mappingRepository.findById(mappingId);
                if (mappingOpt.isPresent()) {
                    String fileName = mappingOpt.get().getFileName();
                    Path candidate = Paths.get(vaultsBasePath, "default", fileName).toAbsolutePath().normalize();
                    if (Files.exists(candidate)) {
                        crosswalkParquet = candidate;
                    }
                }
            }

            // Extract dimension columns
            List<String> dimensionCols = new ArrayList<>();
            if (jsonNode.has("dimension_columns") && jsonNode.path("dimension_columns").isArray()) {
                for (JsonNode colNode : jsonNode.path("dimension_columns")) {
                    dimensionCols.add(colNode.asText());
                }
            }
            if (dimensionCols.isEmpty()) {
                dimensionCols = List.of("facility_name", "facility", "state", "lga", "ward", "organisation_unit_code", "facility_code");
            }

            Long currentUserId = principal != null ? principal.getUserId() : null;
            int count = unpivotEtlService.unpivotAndHarmonize(
                    tempStagingParquet,
                    crosswalkParquet,
                    dimensionCols,
                    currentUserId
            );

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Harmonised wide-to-long ETL completed successfully");
            response.put("records_processed", count);
            return ResponseEntity.ok(response);

        } finally {
            try { Files.deleteIfExists(tempStagingParquet); } catch (Exception ignored) {}
        }
    }
}

