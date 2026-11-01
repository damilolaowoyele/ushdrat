package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.TeamEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<TeamEntity, Long> {
    Optional<TeamEntity> findByNameAndOrganisationId(String name, Long organisationId);
    boolean existsByNameAndOrganisationId(String name, Long organisationId);
}

