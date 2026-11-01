package com.ushdrat.platform.catalog.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record DatasetFileVersionDto(
        Long id,
        @JsonProperty("dataset_id") @JsonAlias("datasetId") Long datasetId,
        @JsonProperty("file_path") @JsonAlias("filePath") String filePath,
        @JsonProperty("version_code") @JsonAlias("versionCode") String versionCode,
        Long rows,
        @JsonProperty("created_at") @JsonAlias("createdAt") String createdAt
) {}

