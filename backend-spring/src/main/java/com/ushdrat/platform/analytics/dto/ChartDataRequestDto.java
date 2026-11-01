package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.analytics.ast.JooqChartAstQueryBuilder;

import java.util.List;

public class ChartDataRequestDto {

    @JsonProperty("dataset_id")
    @JsonAlias({"datasetId", "dataset_id"})
    private Long datasetId;

    private String version;
    private List<String> dimensions;
    private List<JooqChartAstQueryBuilder.MetricDefinition> metrics;
    private List<JooqChartAstQueryBuilder.FilterDefinition> filters;
    private Integer limit;

    public ChartDataRequestDto() {}

    public Long getDatasetId() { return datasetId; }
    public void setDatasetId(Long datasetId) { this.datasetId = datasetId; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public List<String> getDimensions() { return dimensions; }
    public void setDimensions(List<String> dimensions) { this.dimensions = dimensions; }

    public List<JooqChartAstQueryBuilder.MetricDefinition> getMetrics() { return metrics; }
    public void setMetrics(List<JooqChartAstQueryBuilder.MetricDefinition> metrics) { this.metrics = metrics; }

    public List<JooqChartAstQueryBuilder.FilterDefinition> getFilters() { return filters; }
    public void setFilters(List<JooqChartAstQueryBuilder.FilterDefinition> filters) { this.filters = filters; }

    public Integer getLimit() { return limit; }
    public void setLimit(Integer limit) { this.limit = limit; }
}

