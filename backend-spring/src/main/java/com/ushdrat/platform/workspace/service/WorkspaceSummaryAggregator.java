package com.ushdrat.platform.workspace.service;

import com.ushdrat.platform.workspace.dto.WorkspaceSummaryResponseDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class WorkspaceSummaryAggregator {

    private final JdbcTemplate jdbcTemplate;

    public WorkspaceSummaryAggregator(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public WorkspaceSummaryResponseDto getSummary(Long userId) {
        List<Object> charts = new ArrayList<>();
        List<Object> dashboards = new ArrayList<>();
        List<Object> datasets = new ArrayList<>();

        if (userId != null) {
            try {
                List<Map<String, Object>> chartRows = jdbcTemplate.queryForList(
                        "SELECT id, name, created_at, updated_at FROM chart WHERE user_id = ? ORDER BY created_at DESC LIMIT 6",
                        userId
                );
                charts.addAll(chartRows);
            } catch (Exception ignored) {}

            try {
                List<Map<String, Object>> dashRows = jdbcTemplate.queryForList(
                        "SELECT id, name, created_at, updated_at FROM dashboards WHERE user_id = ? ORDER BY created_at DESC LIMIT 6",
                        userId
                );
                dashboards.addAll(dashRows);
            } catch (Exception ignored) {}

            try {
                List<Map<String, Object>> datasetRows = jdbcTemplate.queryForList(
                        "SELECT id, name, description, is_public, slug, created_at, updated_at FROM dataset WHERE (user_id = ? OR created_by = ?) AND (deleted IS FALSE OR deleted IS NULL) ORDER BY created_at DESC LIMIT 6",
                        userId, userId
                );
                datasets.addAll(datasetRows);
            } catch (Exception ignored) {}
        }

        return new WorkspaceSummaryResponseDto(charts, datasets, List.of(), dashboards);
    }
}

