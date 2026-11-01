package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.PeriodTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PeriodTypeRepository extends JpaRepository<PeriodTypeEntity, Long> {
    Optional<PeriodTypeEntity> findByName(String name);
    boolean existsByName(String name);
}

