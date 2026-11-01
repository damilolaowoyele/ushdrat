package com.ushdrat.platform.workspace.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record FolderTreeNodeDto(
        Object key,
        String title,
        int level,
        @JsonProperty("item_id") Long itemId,
        List<FolderTreeNodeDto> children
) {
    public static FolderTreeNodeDto categoryNode(String key, String title, List<FolderTreeNodeDto> children) {
        return new FolderTreeNodeDto(key, title, 1, null, children);
    }

    public static FolderTreeNodeDto itemNode(Object key, String title, Long itemId) {
        return new FolderTreeNodeDto(key, title, 2, itemId, null);
    }
}

