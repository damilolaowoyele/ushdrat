package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.AppLookupEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AppLookupRepository extends JpaRepository<AppLookupEntity, Long> {
    List<AppLookupEntity> findByCategory(String category);
    List<AppLookupEntity> findByCategoryAndActiveTrue(String category);
}

