package com.ushdrat.platform.scheduler.repository;

import com.ushdrat.platform.scheduler.domain.JobExecutionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobExecutionRepository extends JpaRepository<JobExecutionEntity, Long>, JpaSpecificationExecutor<JobExecutionEntity> {
    List<JobExecutionEntity> findByScheduledJobIdOrderByStartedAtDesc(Long scheduledJobId);
}

