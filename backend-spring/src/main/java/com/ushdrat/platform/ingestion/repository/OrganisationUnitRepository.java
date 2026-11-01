package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.OrganisationUnitEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrganisationUnitRepository extends JpaRepository<OrganisationUnitEntity, Long> {
    Optional<OrganisationUnitEntity> findByOrganisationUnitCode(String organisationUnitCode);
    Optional<OrganisationUnitEntity> findByName(String name);
    boolean existsByOrganisationUnitCode(String organisationUnitCode);
}

