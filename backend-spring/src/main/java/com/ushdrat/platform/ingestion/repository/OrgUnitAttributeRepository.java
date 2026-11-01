package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.OrgUnitAttributeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrgUnitAttributeRepository extends JpaRepository<OrgUnitAttributeEntity, Long> {
    Optional<OrgUnitAttributeEntity> findByName(String name);
    boolean existsByName(String name);
}

