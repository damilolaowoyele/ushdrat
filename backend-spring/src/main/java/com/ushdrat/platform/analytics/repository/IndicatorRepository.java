package com.ushdrat.platform.analytics.repository;

import com.ushdrat.platform.analytics.domain.IndicatorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IndicatorRepository extends JpaRepository<IndicatorEntity, Long>, JpaSpecificationExecutor<IndicatorEntity> {
    List<IndicatorEntity> findByIsActiveTrue();
    List<IndicatorEntity> findByCategoryId(Long categoryId);
}

