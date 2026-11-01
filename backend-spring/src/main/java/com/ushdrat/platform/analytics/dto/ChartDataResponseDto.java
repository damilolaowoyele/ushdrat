package com.ushdrat.platform.analytics.dto;

import java.util.List;
import java.util.Map;

public class ChartDataResponseDto {

    private List<String> columns;
    private List<Map<String, Object>> data;
    private String sql;

    public ChartDataResponseDto() {}

    public ChartDataResponseDto(List<String> columns, List<Map<String, Object>> data, String sql) {
        this.columns = columns;
        this.data = data;
        this.sql = sql;
    }

    public List<String> getColumns() { return columns; }
    public void setColumns(List<String> columns) { this.columns = columns; }

    public List<Map<String, Object>> getData() { return data; }
    public void setData(List<Map<String, Object>> data) { this.data = data; }

    public String getSql() { return sql; }
    public void setSql(String sql) { this.sql = sql; }
}

