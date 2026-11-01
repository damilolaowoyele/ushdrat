package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.AppOrganisationUserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppOrganisationUserRepository extends JpaRepository<AppOrganisationUserEntity, Long> {
    List<AppOrganisationUserEntity> findByUserId(Long userId);
    List<AppOrganisationUserEntity> findByOrganisationId(Long organisationId);
    Optional<AppOrganisationUserEntity> findByOrganisationIdAndUserId(Long organisationId, Long userId);
    boolean existsByOrganisationIdAndUserId(Long organisationId, Long userId);
}

