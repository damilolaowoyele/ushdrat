package com.ushdrat.platform.scheduler.engine;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.analytics.mart.FacilityAnalyticsMartEngine;
import com.ushdrat.platform.ingestion.service.DhisSyncService;
import com.ushdrat.platform.scheduler.domain.JobExecutionEntity;
import com.ushdrat.platform.scheduler.domain.ScheduledJobEntity;
import com.ushdrat.platform.scheduler.repository.JobExecutionRepository;
import com.ushdrat.platform.scheduler.repository.ScheduledJobRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class JobExecutionOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(JobExecutionOrchestrator.class);

    private final ScheduledJobRepository jobRepository;
    private final JobExecutionRepository executionRepository;
    private final DhisSyncService dhisSyncService;
    private final FacilityAnalyticsMartEngine martEngine;
    private final ObjectMapper objectMapper;

    // Single-instance execution lock per job ID (max_instances = 1)
    private final Set<Long> runningJobs = ConcurrentHashMap.newKeySet();

    public JobExecutionOrchestrator(
            ScheduledJobRepository jobRepository,
            JobExecutionRepository executionRepository,
            DhisSyncService dhisSyncService,
            FacilityAnalyticsMartEngine martEngine,
            ObjectMapper objectMapper) {
        this.jobRepository = jobRepository;
        this.executionRepository = executionRepository;
        this.dhisSyncService = dhisSyncService;
        this.martEngine = martEngine;
        this.objectMapper = objectMapper;
    }

    public void executeJob(Long jobId) {
        Optional<ScheduledJobEntity> jobOpt = jobRepository.findById(jobId);
        if (jobOpt.isEmpty() || !Boolean.TRUE.equals(jobOpt.get().getIsActive())) {
            log.warn("Job {} not found or inactive, skipping execution", jobId);
            return;
        }

        ScheduledJobEntity job = jobOpt.get();

        // 1. Single-Instance Execution Lock (max_instances = 1)
        if (!runningJobs.add(jobId)) {
            log.warn("Job {} ({}) already in progress, skipping trigger as SKIPPED_OVERLAP", jobId, job.getTaskName());
            JobExecutionEntity skipped = new JobExecutionEntity();
            skipped.setScheduledJobId(jobId);
            skipped.setStartedAt(LocalDateTime.now());
            skipped.setFinishedAt(LocalDateTime.now());
            skipped.setStatus("SKIPPED_OVERLAP");
            skipped.setDurationMs(0L);
            executionRepository.save(skipped);
            return;
        }

        Instant startInstant = Instant.now();
        JobExecutionEntity execution = new JobExecutionEntity();
        execution.setScheduledJobId(jobId);
        execution.setStartedAt(LocalDateTime.now());
        execution.setStatus("RUNNING");
        execution = executionRepository.save(execution);

        try {
            log.info("Executing scheduled job {}: {}", jobId, job.getTaskName());
            Object result = dispatchTask(job.getTaskName(), job.getScheduleConfig());

            Instant finishInstant = Instant.now();
            execution.setFinishedAt(LocalDateTime.now());
            execution.setDurationMs(Duration.between(startInstant, finishInstant).toMillis());
            execution.setStatus("SUCCESS");
            if (result != null) {
                try {
                    execution.setResult(objectMapper.writeValueAsString(result));
                } catch (Exception e) {
                    execution.setResult(result.toString());
                }
            }
            executionRepository.save(execution);

            log.info("Job {} completed successfully in {} ms", jobId, execution.getDurationMs());

        } catch (Throwable t) {
            Instant finishInstant = Instant.now();
            log.error("Execution failed for job {}: {}", jobId, t.getMessage(), t);

            StringWriter sw = new StringWriter();
            t.printStackTrace(new PrintWriter(sw));

            execution.setFinishedAt(LocalDateTime.now());
            execution.setDurationMs(Duration.between(startInstant, finishInstant).toMillis());
            execution.setStatus("FAILED");
            execution.setStackTrace(sw.toString());
            executionRepository.save(execution);

        } finally {
            runningJobs.remove(jobId);

            // 3. Automated Pipeline Chaining: Refresh facility mart after DHIS2 sync (success or failure)
            if ("sync_dhis2_data".equalsIgnoreCase(job.getTaskName())) {
                log.info("Triggering chained downstream Facility Analytics Mart refresh");
                try {
                    martEngine.generateFacilityMart(job.getCreatedBy());
                } catch (Exception e) {
                    log.error("Chained mart refresh failed: {}", e.getMessage(), e);
                }
            }
        }
    }

    private Object dispatchTask(String taskName, String configJson) throws Exception {
        JsonNode config = (configJson != null && !configJson.isBlank())
                ? objectMapper.readTree(configJson)
                : objectMapper.createObjectNode();

        return switch (taskName.toLowerCase()) {
            case "sync_dhis2_data" -> dhisSyncService.syncNow(config, null);
            case "run_analytics_table", "refresh_facility_mart" -> {
                long rows = martEngine.generateFacilityMart(null);
                yield Map.of("status", "success", "rows_generated", rows);
            }
            default -> Map.of("status", "success", "message", "Executed generic task: " + taskName);
        };
    }
}

