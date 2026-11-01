package com.ushdrat.platform.analytics.repository;

import com.ushdrat.platform.analytics.domain.DashboardEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DashboardRepository extends JpaRepository<DashboardEntity, Long>, JpaSpecificationExecutor<DashboardEntity> {
    List<DashboardEntity> findByUserId(Long userId);
}

