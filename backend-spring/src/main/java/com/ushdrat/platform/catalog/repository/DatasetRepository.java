package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DatasetRepository extends JpaRepository<DatasetEntity, Long>, JpaSpecificationExecutor<DatasetEntity> {
    Optional<DatasetEntity> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<DatasetEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<DatasetEntity> findByIsPublicTrueOrderByCreatedAtDesc();
}

