package com.ushdrat.platform.catalog.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.identity.dto.UserDto;

import java.util.List;
import java.util.Map;

public record DatasetDetailResponseDto(
        Long id,
        String name,
        String description,
        @JsonProperty("is_public") @JsonAlias("isPublic") Boolean isPublic,
        @JsonProperty("created_at") @JsonAlias("createdAt") String createdAt,
        @JsonProperty("updated_at") @JsonAlias("updatedAt") String updatedAt,
        @JsonProperty("user_id") @JsonAlias("userId") Long userId,
        @JsonProperty("category_id") @JsonAlias("categoryId") Long categoryId,
        String category,
        String source,
        String slug,
        String uid,
        @JsonProperty("connection_id") @JsonAlias("connectionId") Long connectionId,
        @JsonProperty("table_name") @JsonAlias("tableName") String tableName,
        @JsonProperty("data_source_type_id") @JsonAlias("dataSourceTypeId") Long dataSourceTypeId,
        @JsonProperty("data_source_type") Object dataSourceType,
        Object extras,
        List<String> tags,
        List<Map<String, Object>> preview,
        String version,
        @JsonProperty("version_id") Long versionId,
        List<DatasetFileVersionDto> versions,
        List<DatasetColumnDto> columns,
        UserDto user
) {}

