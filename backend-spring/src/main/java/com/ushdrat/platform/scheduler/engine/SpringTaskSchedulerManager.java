package com.ushdrat.platform.scheduler.engine;

import com.ushdrat.platform.scheduler.domain.ScheduledJobEntity;
import com.ushdrat.platform.scheduler.repository.ScheduledJobRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.scheduling.support.CronTrigger;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.time.Duration;
import java.time.ZoneId;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ScheduledFuture;

@Service
public class SpringTaskSchedulerManager {

    private static final Logger log = LoggerFactory.getLogger(SpringTaskSchedulerManager.class);

    @Value("${ushdrat.scheduler.enabled:true}")
    private boolean schedulerEnabled;

    private final ScheduledJobRepository jobRepository;
    private final JobExecutionOrchestrator orchestrator;
    private final ThreadPoolTaskScheduler taskScheduler;
    private final Map<Long, ScheduledFuture<?>> activeTasks = new ConcurrentHashMap<>();

    public SpringTaskSchedulerManager(
            ScheduledJobRepository jobRepository,
            JobExecutionOrchestrator orchestrator) {
        this.jobRepository = jobRepository;
        this.orchestrator = orchestrator;
        this.taskScheduler = new ThreadPoolTaskScheduler();
        this.taskScheduler.setPoolSize(5);
        this.taskScheduler.setThreadNamePrefix("ushdrat-sched-");
        this.taskScheduler.initialize();
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initAndScheduleActiveJobs() {
        if (!schedulerEnabled) {
            log.info("Task scheduler is disabled via configuration");
            return;
        }
        log.info("Initializing active background scheduled jobs");
        jobRepository.findByIsActiveTrue().forEach(this::registerJob);
    }

    public synchronized void registerJob(ScheduledJobEntity job) {
        cancelJob(job.getId());

        if (!schedulerEnabled) {
            log.info("Task scheduler is disabled via configuration");
            return;
        }

        if (!Boolean.TRUE.equals(job.getIsActive()))
            return;

        Runnable task = () -> orchestrator.executeJob(job.getId());

        try {
            ScheduledFuture<?> future = switch (job.getTriggerType().toLowerCase()) {
                case "cron" -> {
                    String cron = job.getCronExpression();
                    if (cron == null || cron.isBlank()) {
                        cron = extractCronFromConfig(job.getScheduleConfig());
                    }
                    yield taskScheduler.schedule(task, new CronTrigger(cron));
                }
                case "interval" -> {
                    int sec = (job.getIntervalSeconds() != null && job.getIntervalSeconds() > 0)
                            ? job.getIntervalSeconds()
                            : extractIntervalFromConfig(job.getScheduleConfig());
                    yield taskScheduler.scheduleWithFixedDelay(task, java.time.Instant.now().plus(Duration.ofSeconds(1)), Duration.ofSeconds(sec));
                }
                case "date" -> {
                    if (job.getRunAtDate() != null) {
                        yield taskScheduler.schedule(task,
                                job.getRunAtDate().atZone(ZoneId.systemDefault()).toInstant());
                    } else {
                        yield taskScheduler.schedule(task, new CronTrigger("0 0 0 * * ?"));
                    }
                }
                default -> throw new IllegalArgumentException("Unknown trigger type: " + job.getTriggerType());
            };

            activeTasks.put(job.getId(), future);
            log.info("Registered scheduled job {}: {} ({})", job.getId(), job.getTaskName(), job.getTriggerType());
        } catch (Exception e) {
            log.error("Failed to schedule job {}: {}", job.getId(), e.getMessage());
        }
    }

    public synchronized void cancelJob(Long jobId) {
        ScheduledFuture<?> future = activeTasks.remove(jobId);
        if (future != null) {
            future.cancel(false);
            log.info("Cancelled scheduled job {}", jobId);
        }
    }

    public synchronized void pauseJob(Long jobId) {
        cancelJob(jobId);
        jobRepository.findById(jobId).ifPresent(j -> {
            j.setIsActive(false);
            jobRepository.save(j);
        });
    }

    public synchronized void resumeJob(Long jobId) {
        jobRepository.findById(jobId).ifPresent(j -> {
            j.setIsActive(true);
            jobRepository.save(j);
            registerJob(j);
        });
    }

    @PreDestroy
    public void shutdown() {
        activeTasks.values().forEach(f -> f.cancel(false));
        taskScheduler.shutdown();
    }

    private String extractCronFromConfig(String configJson) {
        if (configJson != null && !configJson.isBlank()) {
            try {
                com.fasterxml.jackson.databind.JsonNode node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(configJson);
                if (node.hasNonNull("cron")) return node.get("cron").asText();
                if (node.hasNonNull("cron_expression")) return node.get("cron_expression").asText();
            } catch (Exception ignored) {}
        }
        return "0 0 8 * * ?";
    }

    private int extractIntervalFromConfig(String configJson) {
        if (configJson != null && !configJson.isBlank()) {
            try {
                com.fasterxml.jackson.databind.JsonNode node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(configJson);
                if (node.hasNonNull("seconds")) return node.get("seconds").asInt();
                if (node.hasNonNull("interval_seconds")) return node.get("interval_seconds").asInt();
                if (node.hasNonNull("interval")) return node.get("interval").asInt();
            } catch (Exception ignored) {}
        }
        return 3600;
    }
}
