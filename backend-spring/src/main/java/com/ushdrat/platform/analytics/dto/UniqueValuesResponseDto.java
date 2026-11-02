package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.ArrayList;
import java.util.List;

public class UniqueValuesResponseDto {

    @JsonProperty("unique_values")
    @JsonAlias({"unique_values", "values"})
    private List<Object> uniqueValues = new ArrayList<>();

    public UniqueValuesResponseDto() {}

    public UniqueValuesResponseDto(List<Object> uniqueValues) {
        this.uniqueValues = uniqueValues != null ? uniqueValues : new ArrayList<>();
    }

    public List<Object> getUniqueValues() { return uniqueValues; }
    public void setUniqueValues(List<Object> uniqueValues) { this.uniqueValues = uniqueValues != null ? uniqueValues : new ArrayList<>(); }

    @JsonIgnore
    public List<Object> getValues() { return uniqueValues; }
    public void setValues(List<Object> values) { this.uniqueValues = values != null ? values : new ArrayList<>(); }
}


