package com.ushdrat.platform.common.dto;

import java.util.List;

public record PaginatedResponseDto<T>(
        long total,
        int page,
        List<T> items
) {
    public static <T> PaginatedResponseDto<T> of(List<T> items, long total, int page, int pageSize) {
        return new PaginatedResponseDto<>(total, page, items);
    }
}

