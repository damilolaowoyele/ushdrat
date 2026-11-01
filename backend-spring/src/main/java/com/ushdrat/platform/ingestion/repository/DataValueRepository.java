package com.ushdrat.platform.ingestion.repository;

import com.ushdrat.platform.ingestion.domain.DataValueEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataValueRepository extends JpaRepository<DataValueEntity, Long>, JpaSpecificationExecutor<DataValueEntity> {
    Optional<DataValueEntity> findByDataElementIdAndOrganisationUnitIdAndReportDate(
            Long dataElementId, Long organisationUnitId, LocalDate reportDate
    );
    List<DataValueEntity> findByOrganisationUnitId(Long organisationUnitId);
}

