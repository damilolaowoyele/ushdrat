package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DatasetFileRepository extends JpaRepository<DatasetFileEntity, Long> {
    List<DatasetFileEntity> findByDatasetIdOrderByCreatedAtDesc(Long datasetId);
    Optional<DatasetFileEntity> findFirstByDatasetIdOrderByCreatedAtDesc(Long datasetId);
    Optional<DatasetFileEntity> findByDatasetIdAndVersionCode(Long datasetId, String versionCode);
    long countByDatasetId(Long datasetId);
}

