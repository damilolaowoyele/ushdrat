package com.ushdrat.platform.catalog.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record DatasetColumnDto(
        Long id,
        String name,
        @JsonProperty("data_type") @JsonAlias("dataType") String dataType,
        String description,
        @JsonProperty("dataset_file_id") @JsonAlias("datasetFileId") Long datasetFileId,
        @JsonProperty("created_at") @JsonAlias("createdAt") String createdAt,
        @JsonProperty("updated_at") @JsonAlias("updatedAt") String updatedAt,
        Boolean hidden,
        String expression,
        String type
) {
    public DatasetColumnDto(String name, String dataType, String description) {
        this(null, name, dataType, description, null, null, null, false, null, dataType);
    }
}

