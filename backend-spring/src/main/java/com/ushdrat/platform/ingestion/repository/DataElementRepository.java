package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.DataElementEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DataElementRepository extends JpaRepository<DataElementEntity, Long>, JpaSpecificationExecutor<DataElementEntity> {
    Optional<DataElementEntity> findByCode(String code);
    Optional<DataElementEntity> findByNameIgnoreCase(String name);
}

