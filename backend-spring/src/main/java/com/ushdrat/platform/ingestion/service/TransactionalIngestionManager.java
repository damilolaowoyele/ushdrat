package com.ushdrat.platform.ingestion.service;

import com.ushdrat.platform.catalog.domain.ColumnEntity;
import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;
import com.ushdrat.platform.catalog.repository.ColumnRepository;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransactionalIngestionManager {

    private static final Logger log = LoggerFactory.getLogger(TransactionalIngestionManager.class);

    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final ColumnRepository columnRepository;
    private final ApplicationEventPublisher eventPublisher;

    public record IngestionRollbackEvent(Path scratchParquetPath) {}

    public TransactionalIngestionManager(
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            ColumnRepository columnRepository,
            ApplicationEventPublisher eventPublisher) {
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.columnRepository = columnRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(rollbackFor = Exception.class)
    public DatasetEntity publishDataset(
            DatasetEntity dataset,
            DatasetFileEntity datasetFile,
            List<DatasetColumnDto> columns,
            Path scratchParquetPath,
            Path finalVaultPath) throws IOException {

        // Register rollback event to ensure scratch file cleanup on DB failure
        eventPublisher.publishEvent(new IngestionRollbackEvent(scratchParquetPath));

        // 1. Persist dataset entity
        DatasetEntity savedDataset = datasetRepository.save(dataset);

        // 2. Persist version entity
        datasetFile.setDatasetId(savedDataset.getId());
        DatasetFileEntity savedFile = datasetFileRepository.save(datasetFile);

        // 3. Persist columns
        if (columns != null && !columns.isEmpty()) {
            List<ColumnEntity> columnEntities = columns.stream()
                    .map(c -> new ColumnEntity(savedFile.getId(), c.name(), c.dataType()))
                    .toList();
            columnRepository.saveAll(columnEntities);
        }

        // 4. Perform atomic filesystem move (POSIX ATOMIC_MOVE with fallback)
        Files.createDirectories(finalVaultPath.getParent());
        if (Files.exists(scratchParquetPath)) {
            try {
                Files.move(scratchParquetPath, finalVaultPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (Exception e) {
                // If crossing filesystem boundaries where ATOMIC_MOVE fails, fallback to standard copy + delete
                Files.copy(scratchParquetPath, finalVaultPath, StandardCopyOption.REPLACE_EXISTING);
                Files.deleteIfExists(scratchParquetPath);
            }
        }

        return savedDataset;
    }

    @Transactional(rollbackFor = Exception.class)
    public DatasetFileEntity appendVersion(
            DatasetFileEntity datasetFile,
            List<DatasetColumnDto> columns,
            Path scratchParquetPath,
            Path finalVaultPath) throws IOException {

        eventPublisher.publishEvent(new IngestionRollbackEvent(scratchParquetPath));

        DatasetFileEntity savedFile = datasetFileRepository.save(datasetFile);

        datasetRepository.findById(datasetFile.getDatasetId()).ifPresent(ds -> {
            ds.setVersionCode(datasetFile.getVersionCode());
            ds.setRows(datasetFile.getRows());
            ds.setUpdatedAt(LocalDateTime.now());
            datasetRepository.save(ds);
        });

        if (columns != null && !columns.isEmpty()) {
            List<ColumnEntity> columnEntities = columns.stream()
                    .map(c -> new ColumnEntity(savedFile.getId(), c.name(), c.dataType()))
                    .toList();
            columnRepository.saveAll(columnEntities);
        }

        Files.createDirectories(finalVaultPath.getParent());
        if (Files.exists(scratchParquetPath)) {
            try {
                Files.move(scratchParquetPath, finalVaultPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (Exception e) {
                Files.copy(scratchParquetPath, finalVaultPath, StandardCopyOption.REPLACE_EXISTING);
                Files.deleteIfExists(scratchParquetPath);
            }
        }

        return savedFile;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK)
    public void handleIngestionRollback(IngestionRollbackEvent event) {
        try {
            if (event.scratchParquetPath() != null) {
                Files.deleteIfExists(event.scratchParquetPath());
            }
        } catch (Exception e) {
            log.warn("Failed cleaning up scratch file on rollback: {}", event.scratchParquetPath(), e);
        }
    }
}

