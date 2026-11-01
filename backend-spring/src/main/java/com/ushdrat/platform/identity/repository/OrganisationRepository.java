package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.OrganisationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrganisationRepository extends JpaRepository<OrganisationEntity, Long> {
    Optional<OrganisationEntity> findByName(String name);
    boolean existsByName(String name);
}

