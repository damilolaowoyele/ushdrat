package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.OrgUnitLevelEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrgUnitLevelRepository extends JpaRepository<OrgUnitLevelEntity, Long> {
    Optional<OrgUnitLevelEntity> findByName(String name);
    boolean existsByName(String name);
}

