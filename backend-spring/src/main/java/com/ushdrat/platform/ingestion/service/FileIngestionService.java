package com.ushdrat.platform.ingestion.service;

import com.ushdrat.platform.catalog.dto.DatasetColumnDto;
import com.ushdrat.platform.ingestion.dto.UploadStagingResponseDto;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class FileIngestionService {

    private static final Logger log = LoggerFactory.getLogger(FileIngestionService.class);

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".csv", ".tsv", ".txt", ".xlsx", ".xls", ".parquet", ".json", ".dta", ".sav", ".sas7bdat"
    );

    @Value("${ushdrat.storage.uploads-dir:${ushdrat.uploads.path:./uploads}}")
    private String uploadsDir;

    @Value("${ushdrat.storage.vaults-dir:${ushdrat.vaults.path:./vaults}/default}")
    private String vaultsDir;

    private final ParquetMaterializer parquetMaterializer;

    public FileIngestionService(ParquetMaterializer parquetMaterializer) {
        this.parquetMaterializer = parquetMaterializer;
    }

    public Path getUploadsDir() {
        Path p = Paths.get(uploadsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(p);
        } catch (IOException e) {
            log.warn("Could not create uploads directory: {}", p, e);
        }
        return p;
    }

    public Path getVaultsDir() {
        Path p = Paths.get(vaultsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(p);
        } catch (IOException e) {
            log.warn("Could not create vaults directory: {}", p, e);
        }
        return p;
    }

    public UploadStagingResponseDto stageUpload(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Upload file cannot be empty");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            originalFilename = "upload_" + System.currentTimeMillis();
        }

        String lowerName = originalFilename.toLowerCase();
        int dotIdx = lowerName.lastIndexOf('.');
        String ext = (dotIdx >= 0) ? lowerName.substring(dotIdx) : "";
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Unsupported file format: '" + ext + "'. Supported formats: " + String.join(", ", ALLOWED_EXTENSIONS));
        }

        // Sanitize filename to prevent directory traversal
        String safeName = Paths.get(originalFilename).getFileName().toString()
                .replaceAll("[^a-zA-Z0-9._-]", "_");

        String stagingName = UUID.randomUUID().toString() + "_" + safeName;
        Path targetUploadPath = getUploadsDir().resolve(stagingName);

        file.transferTo(targetUploadPath);

        // Convert / inspect via ParquetMaterializer to temporary parquet file
        Path tempStagingParquet = getUploadsDir().resolve(stagingName + ".parquet");
        ParquetMaterializer.MaterializationResult result = parquetMaterializer.materialize(targetUploadPath, tempStagingParquet);

        return new UploadStagingResponseDto(
                stagingName,
                result.columns(),
                result.rowCount()
        );
    }

    public Path stageUploadedFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Upload file cannot be empty");
        }
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            originalFilename = "upload_" + System.currentTimeMillis();
        }
        String safeName = Paths.get(originalFilename).getFileName().toString().replaceAll("[^a-zA-Z0-9._-]", "_");
        String stagingName = UUID.randomUUID().toString() + "_" + safeName;
        Path targetUploadPath = getUploadsDir().resolve(stagingName);
        file.transferTo(targetUploadPath);
        return targetUploadPath;
    }
}

