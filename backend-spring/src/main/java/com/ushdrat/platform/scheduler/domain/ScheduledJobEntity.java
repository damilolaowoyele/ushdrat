package com.ushdrat.platform.scheduler.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheduled_jobs")
public class ScheduledJobEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 255)
    private String name;

    @Column(name = "task_name", nullable = false, length = 150)
    private String taskName;

    @Column(name = "trigger_type", nullable = false, length = 50)
    private String triggerType; // 'cron', 'interval', 'date'

    @Column(name = "cron_expression", length = 100)
    private String cronExpression;

    @Column(name = "interval_seconds")
    private Integer intervalSeconds;

    @Column(name = "run_at_date")
    private LocalDateTime runAtDate;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "schedule_config", columnDefinition = "jsonb")
    private String scheduleConfig;

    @Column(length = 100)
    private String timezone = "UTC";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Object arguments;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public ScheduledJobEntity() {}

    public ScheduledJobEntity(String taskName, String triggerType, String cronExpression, Boolean isActive) {
        this.taskName = taskName;
        this.triggerType = triggerType;
        this.cronExpression = cronExpression;
        this.isActive = isActive;
    }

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

    public String getScheduleConfig() { return scheduleConfig; }
    public void setScheduleConfig(String scheduleConfig) { this.scheduleConfig = scheduleConfig; }

    public String getTimezone() { return timezone != null ? timezone : "UTC"; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public Object getArguments() { return arguments; }
    public void setArguments(Object arguments) { this.arguments = arguments; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

