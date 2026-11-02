package com.ushdrat.platform.scheduler.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ScheduledJobDto {

    private Long id;

    @JsonProperty("name")
    private String name;

    @JsonProperty("task_name")
    @JsonAlias({"taskName", "task_name"})
    private String taskName;

    @JsonProperty("trigger_type")
    @JsonAlias({"triggerType", "trigger_type"})
    private String triggerType;

    @JsonProperty("cron_expression")
    @JsonAlias({"cronExpression", "cron_expression"})
    private String cronExpression;

    @JsonProperty("interval_seconds")
    @JsonAlias({"intervalSeconds", "interval_seconds"})
    private Integer intervalSeconds;

    @JsonProperty("run_at_date")
    @JsonAlias({"runAtDate", "run_at_date"})
    private LocalDateTime runAtDate;

    @JsonProperty("schedule_config")
    @JsonAlias({"scheduleConfig", "schedule_config"})
    private Object scheduleConfig;

    @JsonProperty("enabled")
    @JsonAlias({"enabled", "is_active", "isActive"})
    private Boolean enabled = true;

    @JsonProperty("timezone")
    private String timezone = "UTC";

    @JsonProperty("next_run_time")
    @JsonAlias({"nextRunTime", "next_run_time"})
    private String nextRunTime;

    @JsonProperty("arguments")
    private Object arguments;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    public ScheduledJobDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name != null ? name : taskName; }
    public void setName(String name) { this.name = name; }

    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }

    public String getTriggerType() { return triggerType; }
    public void setTriggerType(String triggerType) { this.triggerType = triggerType; }

    public String getCronExpression() { return cronExpression; }
    public void setCronExpression(String cronExpression) { this.cronExpression = cronExpression; }

    public Integer getIntervalSeconds() { return intervalSeconds; }
    public void setIntervalSeconds(Integer intervalSeconds) { this.intervalSeconds = intervalSeconds; }

    public LocalDateTime getRunAtDate() { return runAtDate; }
    public void setRunAtDate(LocalDateTime runAtDate) { this.runAtDate = runAtDate; }

    public Object getScheduleConfig() { return scheduleConfig; }
    public void setScheduleConfig(Object scheduleConfig) { this.scheduleConfig = scheduleConfig; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public Boolean getIsActive() { return enabled; }
    public void setIsActive(Boolean isActive) { this.enabled = isActive; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public String getNextRunTime() { return nextRunTime; }
    public void setNextRunTime(String nextRunTime) { this.nextRunTime = nextRunTime; }

    public Object getArguments() { return arguments; }
    public void setArguments(Object arguments) { this.arguments = arguments; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
