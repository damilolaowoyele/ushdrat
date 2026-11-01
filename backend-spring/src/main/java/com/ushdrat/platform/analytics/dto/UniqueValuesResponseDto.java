package com.ushdrat.platform.analytics.dto;

import java.util.List;

public class UniqueValuesResponseDto {

    private List<Object> values;

    public UniqueValuesResponseDto() {}

    public UniqueValuesResponseDto(List<Object> values) {
        this.values = values;
    }

    public List<Object> getValues() { return values; }
    public void setValues(List<Object> values) { this.values = values; }
}

