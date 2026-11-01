package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.DatasetTagEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatasetTagRepository extends JpaRepository<DatasetTagEntity, Long> {
    List<DatasetTagEntity> findByDatasetId(Long datasetId);
    List<DatasetTagEntity> findByTagId(Long tagId);
    void deleteByDatasetId(Long datasetId);
}

