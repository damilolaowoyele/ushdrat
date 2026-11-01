package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record DataPageRequestDto(
        String version,
        @JsonProperty("page_size") @JsonAlias("pageSize") Integer pageSize,
        Integer page,
        Object shuffle,
        List<FilterConditionDto> filters
) {
    public record FilterConditionDto(
            String field,
            String op,
            Object value
    ) {}

    public int resolvedPage() {
        return (page != null && page > 0) ? page : 1;
    }

    public int resolvedPageSize() {
        return (pageSize != null && pageSize > 0) ? pageSize : 20;
    }

    public boolean resolvedShuffle() {
        if (shuffle instanceof Boolean b) return b;
        if (shuffle instanceof String s) return "true".equalsIgnoreCase(s);
        return false;
    }
}

