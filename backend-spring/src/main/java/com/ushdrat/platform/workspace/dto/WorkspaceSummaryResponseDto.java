package com.ushdrat.platform.workspace.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Collections;
import java.util.List;

public record WorkspaceSummaryResponseDto(
        @JsonProperty("charts") List<Object> charts,
        @JsonProperty("datasets") List<Object> datasets,
        @JsonProperty("queries") List<Object> queries,
        @JsonProperty("dashboards") List<Object> dashboards
) {
    public static WorkspaceSummaryResponseDto empty() {
        return new WorkspaceSummaryResponseDto(
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList()
        );
    }
}

