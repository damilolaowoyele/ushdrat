package com.ushdrat.platform.catalog.repository;

import com.ushdrat.platform.catalog.domain.DataTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DataTypeRepository extends JpaRepository<DataTypeEntity, Long> {
    Optional<DataTypeEntity> findByName(String name);
    boolean existsByName(String name);
}

