package com.ushdrat.platform.scheduler.repository;

import com.ushdrat.platform.scheduler.domain.ScheduledJobEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ScheduledJobRepository extends JpaRepository<ScheduledJobEntity, Long> {
    Optional<ScheduledJobEntity> findByTaskName(String taskName);
    List<ScheduledJobEntity> findByIsActiveTrue();
    boolean existsByTaskName(String taskName);
}

