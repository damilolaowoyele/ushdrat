package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import java.util.Map;

public record DataPageResponseDto(
        String status,
        List<Map<String, Object>> data,
        Long rows,
        @JsonProperty("total_records") @JsonAlias("totalRecords") Long totalRecords,
        @JsonProperty("total_pages") @JsonAlias("totalPages") Integer totalPages,
        Integer page,
        @JsonProperty("page_size") @JsonAlias("pageSize") Integer pageSize,
        List<String> columns
) {}

