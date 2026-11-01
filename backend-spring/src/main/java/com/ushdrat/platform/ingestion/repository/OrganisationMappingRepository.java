package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.OrganisationMappingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrganisationMappingRepository extends JpaRepository<OrganisationMappingEntity, Long> {
    Optional<OrganisationMappingEntity> findByName(String name);
    boolean existsByName(String name);
}

