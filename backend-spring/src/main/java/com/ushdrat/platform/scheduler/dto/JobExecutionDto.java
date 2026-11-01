package com.ushdrat.platform.scheduler.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class JobExecutionDto {

    private Long id;

    @JsonProperty("scheduled_job_id")
    @JsonAlias({"scheduledJobId", "scheduled_job_id"})
    private Long scheduledJobId;

    @JsonProperty("started_at")
    @JsonAlias({"startedAt", "started_at"})
    private LocalDateTime startedAt;

    @JsonProperty("finished_at")
    @JsonAlias({"finishedAt", "finished_at"})
    private LocalDateTime finishedAt;

    private String status;

    @JsonProperty("duration_ms")
    @JsonAlias({"durationMs", "duration_ms"})
    private Long durationMs;

    private Object result;

    @JsonProperty("stack_trace")
    @JsonAlias({"stackTrace", "stack_trace"})
    private String stackTrace;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    public JobExecutionDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getScheduledJobId() { return scheduledJobId; }
    public void setScheduledJobId(Long scheduledJobId) { this.scheduledJobId = scheduledJobId; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getDurationMs() { return durationMs; }
    public void setDurationMs(Long durationMs) { this.durationMs = durationMs; }

    public Object getResult() { return result; }
    public void setResult(Object result) { this.result = result; }

    public String getStackTrace() { return stackTrace; }
    public void setStackTrace(String stackTrace) { this.stackTrace = stackTrace; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

