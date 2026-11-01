package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;

import java.util.List;

public record CreateDatasetFileVersionResponseDto(
        String message,
        @JsonProperty("file_path") @JsonAlias("filePath") String filePath,
        @JsonProperty("version_code") @JsonAlias("versionCode") String versionCode,
        Long rows,
        List<DatasetColumnDto> columns
) {}

