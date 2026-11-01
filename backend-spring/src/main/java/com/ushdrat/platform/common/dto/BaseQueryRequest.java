package com.ushdrat.platform.common.dto;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Collections;
import java.util.Map;

public record BaseQueryRequest(
        int page,
        int pageSize,
        boolean paging,
        Map<String, String> filters,
        Map<String, String> searches,
        Sort sort,
        Pageable pageable
) {
    public static BaseQueryRequest of(int page, int pageSize) {
        return new BaseQueryRequest(
                page,
                pageSize,
                true,
                Collections.emptyMap(),
                Collections.emptyMap(),
                Sort.unsorted(),
                Pageable.ofSize(pageSize).withPage(Math.max(0, page - 1))
        );
    }
}

