package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.ArrayList;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChartDataResponseDto {

    private List<ColumnLabelDto> labels = new ArrayList<>();
    private List<ColumnDataDto> data = new ArrayList<>();
    private List<String> columns;
    private String sql;

    public static class ColumnLabelDto {
        @JsonProperty("column_name")
        private String columnName;
        private List<Object> values = new ArrayList<>();

        public ColumnLabelDto() {}

        public ColumnLabelDto(String columnName, List<Object> values) {
            this.columnName = columnName;
            this.values = values != null ? values : new ArrayList<>();
        }

        public String getColumnName() { return columnName; }
        public void setColumnName(String columnName) { this.columnName = columnName; }

        public List<Object> getValues() { return values; }
        public void setValues(List<Object> values) { this.values = values; }
    }

    public static class ColumnDataDto {
        @JsonProperty("column_name")
        private String columnName;
        private List<Object> values = new ArrayList<>();
        private String type = "bar";

        public ColumnDataDto() {}

        public ColumnDataDto(String columnName, List<Object> values, String type) {
            this.columnName = columnName;
            this.values = values != null ? values : new ArrayList<>();
            this.type = (type != null && !type.isBlank()) ? type : "bar";
        }

        public String getColumnName() { return columnName; }
        public void setColumnName(String columnName) { this.columnName = columnName; }

        public List<Object> getValues() { return values; }
        public void setValues(List<Object> values) { this.values = values; }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
    }

    public ChartDataResponseDto() {}

    public ChartDataResponseDto(List<ColumnLabelDto> labels, List<ColumnDataDto> data) {
        this.labels = labels;
        this.data = data;
    }

    public ChartDataResponseDto(List<ColumnLabelDto> labels, List<ColumnDataDto> data, List<String> columns, String sql) {
        this.labels = labels;
        this.data = data;
        this.columns = columns;
        this.sql = sql;
    }

    public List<ColumnLabelDto> getLabels() { return labels; }
    public void setLabels(List<ColumnLabelDto> labels) { this.labels = labels; }

    public List<ColumnDataDto> getData() { return data; }
    public void setData(List<ColumnDataDto> data) { this.data = data; }

    public List<String> getColumns() { return columns; }
    public void setColumns(List<String> columns) { this.columns = columns; }

    public String getSql() { return sql; }
    public void setSql(String sql) { this.sql = sql; }
}


