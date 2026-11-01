package com.ushdrat.platform.workspace.dto;

import java.util.List;

public record FolderTreeResponseDto(
        List<FolderTreeNodeDto> items
) {}

