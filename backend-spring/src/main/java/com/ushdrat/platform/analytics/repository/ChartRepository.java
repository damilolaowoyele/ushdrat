package com.ushdrat.platform.analytics.repository;

import com.ushdrat.platform.analytics.domain.ChartEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChartRepository extends JpaRepository<ChartEntity, Long>, JpaSpecificationExecutor<ChartEntity> {
    List<ChartEntity> findByDatasetId(Long datasetId);
    List<ChartEntity> findByUserId(Long userId);
}

