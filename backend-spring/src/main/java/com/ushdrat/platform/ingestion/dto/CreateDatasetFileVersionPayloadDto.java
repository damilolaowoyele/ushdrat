package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;

import java.util.List;

public record CreateDatasetFileVersionPayloadDto(
        String filename,
        @JsonProperty("dataset_id") @JsonAlias("datasetId") Long datasetId,
        @JsonProperty("version_code") @JsonAlias("versionCode") String versionCode,
        Long rows,
        List<DatasetColumnDto> columns
) {}

