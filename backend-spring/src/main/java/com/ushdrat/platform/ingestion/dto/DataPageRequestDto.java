package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record DataPageRequestDto(
        String version,
        @JsonProperty("page_size") @JsonAlias("pageSize") Integer pageSize,
        Integer page,
        Object shuffle,
        List<FilterConditionDto> filters,
        @JsonProperty("sort") @JsonAlias({"sortBy", "sort_by", "orderBy", "order_by"}) String sort,
        @JsonProperty("sort_order") @JsonAlias({"sortOrder", "order"}) String sortOrder
) {
    public DataPageRequestDto(
            String version,
            Integer pageSize,
            Integer page,
            Object shuffle,
            List<FilterConditionDto> filters
    ) {
        this(version, pageSize, page, shuffle, filters, null, null);
    }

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

    public String resolvedSortColumn() {
        return (sort != null && !sort.isBlank()) ? sort.trim() : null;
    }

    public String resolvedSortDirection() {
        return (sortOrder != null && "DESC".equalsIgnoreCase(sortOrder.trim())) ? "DESC" : "ASC";
    }
}
