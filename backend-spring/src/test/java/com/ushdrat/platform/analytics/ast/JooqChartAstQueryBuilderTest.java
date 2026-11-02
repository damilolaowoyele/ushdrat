package com.ushdrat.platform.analytics.ast;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class JooqChartAstQueryBuilderTest {

    private final JooqChartAstQueryBuilder queryBuilder = new JooqChartAstQueryBuilder();

    @Test
    @DisplayName("REQ-CHT-01: Mitigates D39 & D40 by safely projecting COUNT(*) when metrics are empty")
    void testEmptyMetricsFallback() {
        JooqChartAstQueryBuilder.ChartQueryRequest request = new JooqChartAstQueryBuilder.ChartQueryRequest(
                "/app/vaults/default/facility_data.parquet",
                List.of("state", "lga"),
                Collections.emptyList(), // Empty metrics!
                Collections.emptyList(),
                100
        );

        String sql = queryBuilder.compileChartSql(request);

        assertNotNull(sql);
        assertTrue(sql.contains("count(*)") && sql.contains("\"COUNT(*)\""), "Should project COUNT(*) when metrics list is empty");
        assertTrue(sql.contains("read_parquet('/app/vaults/default/facility_data.parquet')"));
        assertTrue(sql.contains("group by \"state\", \"lga\""));
        assertTrue(sql.contains("limit 100"));
    }

    @Test
    @DisplayName("REQ-CHT-01: Projects custom aggregations with unambiguous aliases (retiring D47)")
    void testCustomAggregationsAndAliases() {
        JooqChartAstQueryBuilder.ChartQueryRequest request = new JooqChartAstQueryBuilder.ChartQueryRequest(
                "/app/vaults/default/facility_data.parquet",
                List.of("facility_name"),
                List.of(
                        new JooqChartAstQueryBuilder.MetricDefinition("anc_visits", "SUM", "Total_ANC"),
                        new JooqChartAstQueryBuilder.MetricDefinition("opd_cases", "AVG", "Average_OPD")
                ),
                List.of(
                        new JooqChartAstQueryBuilder.FilterDefinition("state", "eq", "Bauchi"),
                        new JooqChartAstQueryBuilder.FilterDefinition("anc_visits", "gt", 50)
                ),
                500
        );

        String sql = queryBuilder.compileChartSql(request);

        assertNotNull(sql);
        assertTrue(sql.contains("sum(cast(\"anc_visits\" as double))") && sql.contains("\"Total_ANC\""));
        assertTrue(sql.contains("avg(cast(\"opd_cases\" as double))") && sql.contains("\"Average_OPD\""));
        assertTrue(sql.contains("\"state\" = 'Bauchi'"));
        assertTrue(sql.contains("\"anc_visits\" > 50"));
        assertTrue(sql.contains("limit 500"));
    }

    @Test
    @DisplayName("REQ-CHT-02: Supports symbolic filter operators (=, !=, <>, >, >=, <, <=, LIKE, IN)")
    void testSymbolicFilterOperators() {
        JooqChartAstQueryBuilder.ChartQueryRequest request = new JooqChartAstQueryBuilder.ChartQueryRequest(
                "/app/vaults/default/facility_data.parquet",
                List.of("state"),
                List.of(new JooqChartAstQueryBuilder.MetricDefinition("cases", "SUM", "Total_Cases", "bar")),
                List.of(
                        new JooqChartAstQueryBuilder.FilterDefinition("state", "=", "Bauchi"),
                        new JooqChartAstQueryBuilder.FilterDefinition("lga", "!=", "Unknown"),
                        new JooqChartAstQueryBuilder.FilterDefinition("cases", ">", 10),
                        new JooqChartAstQueryBuilder.FilterDefinition("cases", "<=", 100)
                ),
                100
        );

        String sql = queryBuilder.compileChartSql(request);

        assertNotNull(sql);
        assertTrue(sql.contains("\"state\" = 'Bauchi'"));
        assertTrue(sql.contains("\"lga\" <> 'Unknown'") || sql.contains("\"lga\" != 'Unknown'"));
        assertTrue(sql.contains("\"cases\" > 10"));
        assertTrue(sql.contains("\"cases\" <= 100"));
    }
}
