package com.ushdrat.platform.common.dto;

import java.util.List;

public record PaginatedResponseDto<T>(
        long total,
        int page,
        List<T> items
) {}

