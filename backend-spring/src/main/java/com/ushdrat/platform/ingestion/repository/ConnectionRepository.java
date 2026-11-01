package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.ConnectionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConnectionRepository extends JpaRepository<ConnectionEntity, Long>, JpaSpecificationExecutor<ConnectionEntity> {
    List<ConnectionEntity> findByOrganisationId(Long organisationId);
    List<ConnectionEntity> findByIsActiveTrue();
}

