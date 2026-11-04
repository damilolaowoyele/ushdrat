package com.ushdrat.platform.scheduler.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.scheduler.domain.JobExecutionEntity;
import com.ushdrat.platform.scheduler.domain.ScheduledJobEntity;
import com.ushdrat.platform.scheduler.dto.CreateScheduledJobDto;
import com.ushdrat.platform.scheduler.dto.JobExecutionDto;
import com.ushdrat.platform.scheduler.dto.ScheduledJobDto;
import com.ushdrat.platform.scheduler.engine.SpringTaskSchedulerManager;
import com.ushdrat.platform.scheduler.repository.JobExecutionRepository;
import com.ushdrat.platform.scheduler.repository.ScheduledJobRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/scheduler")
public class SchedulerAdminController {

    private final ScheduledJobRepository jobRepository;
    private final JobExecutionRepository executionRepository;
    private final SpringTaskSchedulerManager schedulerManager;
    private final com.ushdrat.platform.scheduler.engine.JobExecutionOrchestrator orchestrator;
    private final ObjectMapper objectMapper;

    private static final List<String> AVAILABLE_TASKS = List.of(
            "sync_dhis2_data",
            "run_analytics_table",
            "refresh_database_connections"
    );

    public SchedulerAdminController(
            ScheduledJobRepository jobRepository,
            JobExecutionRepository executionRepository,
            SpringTaskSchedulerManager schedulerManager,
            com.ushdrat.platform.scheduler.engine.JobExecutionOrchestrator orchestrator,
            ObjectMapper objectMapper) {
        this.jobRepository = jobRepository;
        this.executionRepository = executionRepository;
        this.schedulerManager = schedulerManager;
        this.orchestrator = orchestrator;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/tasks")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, List<String>>> getAvailableTasks() {
        return ResponseEntity.ok(Map.of("tasks", AVAILABLE_TASKS));
    }

    @GetMapping("/jobs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, List<ScheduledJobDto>>> getJobs() {
        List<ScheduledJobDto> dtos = jobRepository.findAll().stream().map(this::toJobDto).toList();
        return ResponseEntity.ok(Map.of("jobs", dtos));
    }

    @PostMapping("/jobs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> createJob(
            @RequestBody CreateScheduledJobDto dto,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        ScheduledJobEntity entity = new ScheduledJobEntity();
        String name = (dto.getName() != null && !dto.getName().isBlank()) ? dto.getName() : dto.getTaskName();
        entity.setName(name);
        entity.setTaskName(dto.getTaskName());
        entity.setTriggerType(dto.getTriggerType() != null ? dto.getTriggerType() : "cron");
        entity.setCronExpression(dto.getCronExpression());
        entity.setIntervalSeconds(dto.getIntervalSeconds());
        entity.setRunAtDate(dto.getRunAtDate());

        if (dto.getScheduleConfig() != null) {
            String configStr;
            if (dto.getScheduleConfig() instanceof String s) {
                configStr = s;
            } else {
                try {
                    configStr = objectMapper.writeValueAsString(dto.getScheduleConfig());
                } catch (Exception e) {
                    configStr = dto.getScheduleConfig().toString();
                }
            }
            entity.setScheduleConfig(configStr);

            if (entity.getIntervalSeconds() == null) {
                try {
                    com.fasterxml.jackson.databind.JsonNode node = objectMapper.readTree(configStr);
                    if (node.hasNonNull("seconds")) entity.setIntervalSeconds(node.get("seconds").asInt());
                    else if (node.hasNonNull("interval_seconds")) entity.setIntervalSeconds(node.get("interval_seconds").asInt());
                    else if (node.hasNonNull("interval")) entity.setIntervalSeconds(node.get("interval").asInt());
                } catch (Exception ignored) {}
            }
            if (entity.getCronExpression() == null) {
                try {
                    com.fasterxml.jackson.databind.JsonNode node = objectMapper.readTree(configStr);
                    if (node.hasNonNull("cron")) entity.setCronExpression(node.get("cron").asText());
                    else if (node.hasNonNull("cron_expression")) entity.setCronExpression(node.get("cron_expression").asText());
                } catch (Exception ignored) {}
            }
        }

        // Validate cron grammar when trigger type is cron
        if ("cron".equalsIgnoreCase(entity.getTriggerType())) {
            String cron = entity.getCronExpression();
            if (cron == null || cron.isBlank()) {
                throw new IllegalArgumentException("Cron expression is required for cron trigger type");
            }
            try {
                new org.springframework.scheduling.support.CronTrigger(cron);
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid cron expression: " + cron);
            }
        }

        entity.setTimezone(dto.getTimezone() != null ? dto.getTimezone() : "UTC");
        if (dto.getArguments() != null) {
            try {
                entity.setArguments(objectMapper.writeValueAsString(dto.getArguments()));
            } catch (Exception e) {
                entity.setArguments(dto.getArguments().toString());
            }
        }
        entity.setIsActive(dto.getEnabled() != null ? dto.getEnabled() : true);
        if (principal != null) {
            entity.setCreatedBy(principal.getUserId());
        }

        ScheduledJobEntity saved = jobRepository.save(entity);
        schedulerManager.registerJob(saved);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Job created and registered successfully");
        response.put("job", toJobDto(saved));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/jobs/{id}/run")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> runJobNow(@PathVariable Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResourceNotFoundException("Scheduled job not found with id: " + id);
        }
        new Thread(() -> orchestrator.executeJob(id)).start();
        return ResponseEntity.ok(Map.of("message", "Job execution triggered successfully"));
    }

    @PostMapping("/jobs/{id}/pause")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> pauseJob(@PathVariable Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResourceNotFoundException("Scheduled job not found with id: " + id);
        }
        schedulerManager.pauseJob(id);
        return ResponseEntity.ok(Map.of("message", "Job paused successfully"));
    }

    @PostMapping("/jobs/{id}/resume")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> resumeJob(@PathVariable Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResourceNotFoundException("Scheduled job not found with id: " + id);
        }
        schedulerManager.resumeJob(id);
        return ResponseEntity.ok(Map.of("message", "Job resumed successfully"));
    }

    @DeleteMapping("/jobs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteJob(@PathVariable Long id) {
        if (!jobRepository.existsById(id)) {
            throw new ResourceNotFoundException("Scheduled job not found with id: " + id);
        }
        schedulerManager.cancelJob(id);
        jobRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully"));
    }

    @GetMapping("/jobs/{id}/executions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, List<JobExecutionDto>>> getExecutions(@PathVariable Long id) {
        List<JobExecutionDto> dtos = executionRepository.findByScheduledJobIdOrderByStartedAtDesc(id)
                .stream()
                .map(this::toExecutionDto)
                .toList();

        return ResponseEntity.ok(Map.of("executions", dtos));
    }

    private ScheduledJobDto toJobDto(ScheduledJobEntity entity) {
        ScheduledJobDto dto = new ScheduledJobDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName() != null ? entity.getName() : entity.getTaskName());
        dto.setTaskName(entity.getTaskName());
        dto.setTriggerType(entity.getTriggerType());
        dto.setCronExpression(entity.getCronExpression());
        dto.setIntervalSeconds(entity.getIntervalSeconds());
        dto.setRunAtDate(entity.getRunAtDate());

        if (entity.getScheduleConfig() != null && !entity.getScheduleConfig().isBlank()) {
            try {
                dto.setScheduleConfig(objectMapper.readTree(entity.getScheduleConfig()));
            } catch (Exception e) {
                dto.setScheduleConfig(entity.getScheduleConfig());
            }
        }

        dto.setEnabled(entity.getIsActive());
        dto.setIsActive(entity.getIsActive());
        dto.setTimezone(entity.getTimezone() != null ? entity.getTimezone() : "UTC");
        if (entity.getArguments() != null && !entity.getArguments().isBlank()) {
            try {
                dto.setArguments(objectMapper.readTree(entity.getArguments()));
            } catch (Exception e) {
                dto.setArguments(entity.getArguments());
            }
        }
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    private JobExecutionDto toExecutionDto(JobExecutionEntity entity) {
        JobExecutionDto dto = new JobExecutionDto();
        dto.setId(entity.getId());
        dto.setScheduledJobId(entity.getScheduledJobId());
        dto.setStartedAt(entity.getStartedAt());
        dto.setFinishedAt(entity.getFinishedAt());
        dto.setStatus(entity.getStatus());
        dto.setDurationMs(entity.getDurationMs());
        if (entity.getResult() != null && !entity.getResult().isBlank()) {
            try {
                dto.setResult(objectMapper.readTree(entity.getResult()));
            } catch (Exception e) {
                dto.setResult(entity.getResult());
            }
        }
        dto.setStackTrace(entity.getStackTrace());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}

