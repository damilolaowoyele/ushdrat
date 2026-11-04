package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChartDto {

    private Long id;
    private String name;
    private String description;

    @JsonProperty("chart_type")
    @JsonAlias({"chartType", "chart_type"})
    private String chartType = "bar";

    private Object dimensions;
    private Object metrics;
    private Object filters;
    private Object options;

    @JsonProperty("file_path")
    @JsonAlias({"filePath", "file_path"})
    private String filePath;

    @JsonProperty("dataset_id")
    @JsonAlias({"datasetId", "dataset_id"})
    private Long datasetId;

    @JsonProperty("user_id")
    @JsonAlias({"userId", "user_id"})
    private Long userId;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    @JsonProperty("updated_at")
    @JsonAlias({"updatedAt", "updated_at"})
    private LocalDateTime updatedAt;

    public ChartDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getChartType() { return chartType; }
    public void setChartType(String chartType) { this.chartType = chartType; }

    public Object getDimensions() { return dimensions; }
    public void setDimensions(Object dimensions) { this.dimensions = dimensions; }

    public Object getMetrics() { return metrics; }
    public void setMetrics(Object metrics) { this.metrics = metrics; }

    public Object getFilters() { return filters; }
    public void setFilters(Object filters) { this.filters = filters; }

    public Object getOptions() { return options; }
    public void setOptions(Object options) { this.options = options; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public Long getDatasetId() { return datasetId; }
    public void setDatasetId(Long datasetId) { this.datasetId = datasetId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

