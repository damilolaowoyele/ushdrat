package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;

import java.util.List;

public record UploadStagingResponseDto(
        @JsonProperty("file_path") @JsonAlias("filePath") String filePath,
        @JsonProperty("file_schema") @JsonAlias("fileSchema") List<DatasetColumnDto> fileSchema,
        Long rows
) {}

