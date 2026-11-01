package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.ColumnEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ColumnRepository extends JpaRepository<ColumnEntity, Long> {
    List<ColumnEntity> findByDatasetFileId(Long datasetFileId);
}

