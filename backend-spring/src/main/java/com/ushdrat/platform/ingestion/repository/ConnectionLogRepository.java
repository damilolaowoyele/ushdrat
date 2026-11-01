package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.ConnectionLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConnectionLogRepository extends JpaRepository<ConnectionLogEntity, Long>, JpaSpecificationExecutor<ConnectionLogEntity> {
    List<ConnectionLogEntity> findByConnectionIdOrderByCreatedAtDesc(Long connectionId);
}

