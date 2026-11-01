package com.ushdrat.platform.workspace.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public record FolderCategoryDto(
        Long id,
        String name,
        @JsonProperty("folder_type") @JsonAlias("folderType") String folderType,
        @JsonProperty("created_at") @JsonAlias("createdAt") String createdAt,
        @JsonProperty("updated_at") @JsonAlias("updatedAt") String updatedAt,
        @JsonProperty("created_by") @JsonAlias("createdBy") Long createdBy,
        @JsonProperty("updated_by") @JsonAlias("updatedBy") Long updatedBy,
        String uid
) {}

