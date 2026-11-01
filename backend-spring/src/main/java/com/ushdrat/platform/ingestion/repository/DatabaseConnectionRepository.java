package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.DatabaseConnectionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatabaseConnectionRepository extends JpaRepository<DatabaseConnectionEntity, Long>, JpaSpecificationExecutor<DatabaseConnectionEntity> {
    List<DatabaseConnectionEntity> findByOrganisationId(Long organisationId);
    List<DatabaseConnectionEntity> findByIsActiveTrue();
}

