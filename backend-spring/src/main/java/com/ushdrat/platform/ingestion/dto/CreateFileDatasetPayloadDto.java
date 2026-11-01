package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;

import java.util.List;

public record CreateFileDatasetPayloadDto(
        String name,
        String description,
        @JsonProperty("category_id") @JsonAlias("categoryId") Long categoryId,
        @JsonProperty("folder_id") @JsonAlias("folderId") Long folderId,
        @JsonProperty("is_public") @JsonAlias("isPublic") Object isPublic,
        @JsonProperty("file_name") @JsonAlias({"fileName", "filePath", "file_path"}) String fileName,
        Long rows,
        @JsonProperty("version_code") @JsonAlias("versionCode") String versionCode,
        List<DatasetColumnDto> columns
) {
    public boolean resolvedIsPublic() {
        if (isPublic instanceof Boolean b) return b;
        if (isPublic instanceof String s) return "true".equalsIgnoreCase(s);
        return false;
    }
}

