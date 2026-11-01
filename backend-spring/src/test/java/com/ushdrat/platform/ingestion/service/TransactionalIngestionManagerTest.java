package com.ushdrat.platform.ingestion.service;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;
import com.ushdrat.platform.catalog.repository.ColumnRepository;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.context.ApplicationEventPublisher;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TransactionalIngestionManagerTest {

    private DatasetRepository datasetRepository;
    private DatasetFileRepository datasetFileRepository;
    private ColumnRepository columnRepository;
    private ApplicationEventPublisher eventPublisher;
    private TransactionalIngestionManager ingestionManager;

    @BeforeEach
    void setUp() {
        datasetRepository = Mockito.mock(DatasetRepository.class);
        datasetFileRepository = Mockito.mock(DatasetFileRepository.class);
        columnRepository = Mockito.mock(ColumnRepository.class);
        eventPublisher = Mockito.mock(ApplicationEventPublisher.class);

        ingestionManager = new TransactionalIngestionManager(
                datasetRepository,
                datasetFileRepository,
                columnRepository,
                eventPublisher
        );
    }

    @Test
    @DisplayName("publishDataset emits IngestionRollbackEvent, persists entities, and moves scratch file atomically")
    void publishDatasetSuccess() throws IOException {
        Path scratch = Files.createTempFile("scratch_", ".parquet");
        Files.writeString(scratch, "DUMMY_PARQUET_DATA");
        Path finalVault = Files.createTempFile("vault_", ".parquet");
        Files.deleteIfExists(finalVault); // Ensure it doesn't exist before move

        try {
            DatasetEntity dataset = new DatasetEntity("Test Data", "Desc", 1L, 1L, "test-data");
            DatasetEntity savedDataset = new DatasetEntity("Test Data", "Desc", 1L, 1L, "test-data");
            savedDataset.setId(42L);
            when(datasetRepository.save(any())).thenReturn(savedDataset);

            DatasetFileEntity fileEntity = new DatasetFileEntity(42L, "test-data.parquet", "v1", 100L);
            fileEntity.setId(10L);
            when(datasetFileRepository.save(any())).thenReturn(fileEntity);

            List<DatasetColumnDto> columns = List.of(
                    new DatasetColumnDto("col1", "VARCHAR", "")
            );

            DatasetEntity result = ingestionManager.publishDataset(dataset, fileEntity, columns, scratch, finalVault);

            assertNotNull(result);
            assertEquals(42L, result.getId());

            // Verify rollback event was published
            ArgumentCaptor<Object> eventCaptor = ArgumentCaptor.forClass(Object.class);
            verify(eventPublisher).publishEvent(eventCaptor.capture());
            assertInstanceOf(TransactionalIngestionManager.IngestionRollbackEvent.class, eventCaptor.getValue());

            // Verify file moved to final vault
            assertTrue(Files.exists(finalVault));
            assertFalse(Files.exists(scratch));
        } finally {
            Files.deleteIfExists(scratch);
            Files.deleteIfExists(finalVault);
        }
    }

    @Test
    @DisplayName("handleIngestionRollback deletes scratch parquet file on failure")
    void handleIngestionRollbackDeletesFile() throws IOException {
        Path scratch = Files.createTempFile("rollback_scratch_", ".parquet");
        assertTrue(Files.exists(scratch));

        ingestionManager.handleIngestionRollback(new TransactionalIngestionManager.IngestionRollbackEvent(scratch));

        assertFalse(Files.exists(scratch), "Scratch file should be deleted on rollback");
    }
}
