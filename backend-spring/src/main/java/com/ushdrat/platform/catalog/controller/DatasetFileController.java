package com.ushdrat.platform.catalog.controller;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.dto.CreateDatasetFileVersionPayloadDto;
import com.ushdrat.platform.ingestion.dto.CreateDatasetFileVersionResponseDto;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import com.ushdrat.platform.ingestion.service.FileIngestionService;
import com.ushdrat.platform.ingestion.service.TransactionalIngestionManager;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/v1/dataset_files")
public class DatasetFileController {

    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final FileIngestionService fileIngestionService;
    private final ParquetMaterializer parquetMaterializer;
    private final TransactionalIngestionManager ingestionManager;

    public DatasetFileController(
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            FileIngestionService fileIngestionService,
            ParquetMaterializer parquetMaterializer,
            TransactionalIngestionManager ingestionManager) {
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.fileIngestionService = fileIngestionService;
        this.parquetMaterializer = parquetMaterializer;
        this.ingestionManager = ingestionManager;
    }

    @PostMapping
    @PreAuthorize("@accessEvaluator.canAccess(#payload.datasetId(), 'dataset', 'WRITE')")
    public ResponseEntity<CreateDatasetFileVersionResponseDto> createVersion(
            @RequestBody CreateDatasetFileVersionPayloadDto payload,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws IOException {

        DatasetEntity dataset = datasetRepository.findById(payload.datasetId())
                .orElseThrow(() -> new ResourceNotFoundException("Dataset", payload.datasetId()));

        // Deterministic version code generation (Retiring D15 time-based collision bugs)
        String versionCode = payload.versionCode();
        if (versionCode == null || versionCode.isBlank()) {
            long existingCount = datasetFileRepository.countByDatasetId(dataset.getId());
            versionCode = "v" + (existingCount + 1);
        }

        String targetParquetName = dataset.getSlug() + "_" + versionCode + ".parquet";
        Path finalVaultPath = fileIngestionService.getVaultsDir().resolve(targetParquetName);

        Path scratchParquetPath;
        long totalRows = payload.rows() != null ? payload.rows() : 0L;
        List<DatasetColumnDto> columns = payload.columns();

        String stagedName = payload.filename();
        Path preStagedParquet = fileIngestionService.getUploadsDir().resolve(stagedName + ".parquet");
        if (Files.exists(preStagedParquet)) {
            scratchParquetPath = preStagedParquet;
        } else {
            Path rawUploaded = fileIngestionService.getUploadsDir().resolve(stagedName);
            scratchParquetPath = Files.createTempFile("ushdrat_scratch_ver_", ".parquet");
            ParquetMaterializer.MaterializationResult matResult = parquetMaterializer.materialize(rawUploaded, scratchParquetPath);
            totalRows = matResult.rowCount();
            if (columns == null || columns.isEmpty()) {
                columns = matResult.columns();
            }
        }

        DatasetFileEntity datasetFile = new DatasetFileEntity(
                dataset.getId(),
                targetParquetName,
                versionCode,
                totalRows
        );

        ingestionManager.appendVersion(datasetFile, columns, scratchParquetPath, finalVaultPath);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                new CreateDatasetFileVersionResponseDto(
                        "Dataset version " + versionCode + " created successfully",
                        targetParquetName,
                        versionCode,
                        totalRows,
                        columns
                )
        );
    }
}

