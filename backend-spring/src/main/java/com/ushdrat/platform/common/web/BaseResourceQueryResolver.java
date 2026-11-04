package com.ushdrat.platform.common.web;

import com.ushdrat.platform.common.dto.BaseQueryRequest;
import org.springframework.core.MethodParameter;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

public class BaseResourceQueryResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.getParameterType().equals(BaseQueryRequest.class);
    }

    @Override
    public Object resolveArgument(MethodParameter parameter,
                                  ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest,
                                  WebDataBinderFactory binderFactory) {
        int page = parseInt(webRequest.getParameter("page"), 1);
        int pageSize = parseInt(webRequest.getParameter("pagesize"), 20);
        boolean paging = !"false".equalsIgnoreCase(webRequest.getParameter("paging"));

        Map<String, String> filters = parseKeyValuePairs(webRequest.getParameter("filter"));
        String searchParam = webRequest.getParameter("search");
        if (searchParam == null || searchParam.isBlank()) {
            searchParam = webRequest.getParameter("q");
        }
        Map<String, String> searches = parseKeyValuePairs(searchParam);
        if (searches.isEmpty() && searchParam != null && !searchParam.isBlank()) {
            searches = Map.of("all", searchParam.trim());
        }

        Sort sort = Sort.unsorted();
        String sortParam = webRequest.getParameter("sort");
        if (sortParam != null && !sortParam.isBlank()) {
            if (sortParam.endsWith("_asc")) {
                sort = Sort.by(Sort.Direction.ASC, sortParam.substring(0, sortParam.length() - 4));
            } else if (sortParam.endsWith("_desc")) {
                sort = Sort.by(Sort.Direction.DESC, sortParam.substring(0, sortParam.length() - 5));
            } else {
                sort = Sort.by(Sort.Direction.ASC, sortParam);
            }
        }

        Pageable pageable = paging ? PageRequest.of(Math.max(0, page - 1), pageSize, sort) : Pageable.unpaged();
        return new BaseQueryRequest(page, pageSize, paging, filters, searches, sort, pageable);
    }

    private Map<String, String> parseKeyValuePairs(String param) {
        if (param == null || param.isBlank()) return Collections.emptyMap();
        Map<String, String> map = new LinkedHashMap<>();
        for (String pair : param.split(",")) {
            String[] kv = pair.split(":", 2);
            if (kv.length == 2) {
                map.put(kv[0].trim(), kv[1].trim());
            } else if (kv.length == 1 && !kv[0].trim().isBlank()) {
                map.put("all", kv[0].trim());
            }
        }
        return map;
    }

    private int parseInt(String val, int defaultVal) {
        try {
            return (val != null) ? Integer.parseInt(val) : defaultVal;
        } catch (NumberFormatException e) {
            return defaultVal;
        }
    }
}

