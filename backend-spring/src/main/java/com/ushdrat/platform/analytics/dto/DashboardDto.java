package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardDto {

    private Long id;

    @JsonProperty("title")
    @JsonAlias({"name", "title"})
    private String title;

    private String description;
    private Object charts;
    private Object extra;
    private Object filter;

    @JsonProperty("file_path")
    @JsonAlias({"filePath", "file_path"})
    private String filePath;

    @JsonProperty("user_id")
    @JsonAlias({"userId", "user_id"})
    private Long userId;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    @JsonProperty("updated_at")
    @JsonAlias({"updatedAt", "updated_at"})
    private LocalDateTime updatedAt;

    public DashboardDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getName() { return title; }
    public void setName(String name) { this.title = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Object getCharts() { return charts; }
    public void setCharts(Object charts) { this.charts = charts; }

    public Object getExtra() { return extra; }
    public void setExtra(Object extra) { this.extra = extra; }

    public Object getFilter() { return filter; }
    public void setFilter(Object filter) { this.filter = filter; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

