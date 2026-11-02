package com.ushdrat.platform.analytics.ast;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.jooq.*;
import org.jooq.conf.ParamType;
import org.jooq.impl.DSL;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Component
public class JooqChartAstQueryBuilder {

    private final DSLContext dsl = DSL.using(SQLDialect.DEFAULT);

    public record ChartQueryRequest(
            String parquetFilePath,
            List<String> dimensions,
            List<MetricDefinition> metrics,
            List<FilterDefinition> filters,
            Integer limit
    ) {}

    public record MetricDefinition(
            @JsonProperty("column") @JsonAlias({"column", "value"}) String column,
            @JsonProperty("aggregation") String aggregation,
            @JsonProperty("alias") @JsonAlias({"alias", "name"}) String alias,
            @JsonProperty("chart_type") @JsonAlias({"chart_type", "chartType", "type"}) String chartType
    ) {
        public MetricDefinition {
            if (chartType == null || chartType.isBlank()) {
                chartType = "bar";
            }
        }

        public MetricDefinition(String column, String aggregation, String alias) {
            this(column, aggregation, alias, "bar");
        }
    }

    public record FilterDefinition(
            @JsonProperty("column") String column,
            @JsonProperty("operator") String operator,
            @JsonProperty("value") Object value
    ) {}

    public String compileChartSql(ChartQueryRequest request) {
        String cleanPath = request.parquetFilePath() != null ? request.parquetFilePath().replace("'", "''") : "";
        Table<?> fromTable = DSL.table("read_parquet('" + cleanPath + "')");

        List<Field<?>> selectFields = new ArrayList<>();
        List<GroupField> groupFields = new ArrayList<>();

        // 1. Project Dimensions
        if (request.dimensions() != null) {
            for (String dim : request.dimensions()) {
                if (dim != null && !dim.isBlank()) {
                    Field<?> dimField = DSL.field(DSL.name(dim));
                    selectFields.add(dimField);
                    groupFields.add(dimField);
                }
            }
        }

        // 2. Project Metrics (Retires D39, D40: handles empty metrics by projecting COUNT(*))
        if (request.metrics() == null || request.metrics().isEmpty()) {
            selectFields.add(DSL.count().as(DSL.name("COUNT(*)")));
        } else {
            for (MetricDefinition m : request.metrics()) {
                if (m.column() == null || m.column().isBlank()) continue;
                Field<?> metricField = DSL.field(DSL.name(m.column()));

                // Retires D47: Disambiguate metric aliases to prevent collision with dimension names
                String aggName = (m.aggregation() != null && !m.aggregation().isBlank()) ? m.aggregation().toUpperCase() : "COUNT";
                String safeAlias = (m.alias() != null && !m.alias().isBlank()) ? m.alias() : (aggName + "(" + m.column() + ")");

                AggregateFunction<?> agg = switch (aggName) {
                    case "SUM" -> DSL.sum(DSL.cast(metricField, Double.class));
                    case "AVG" -> DSL.avg(DSL.cast(metricField, Double.class));
                    case "MIN" -> DSL.min(metricField);
                    case "MAX" -> DSL.max(metricField);
                    default -> DSL.count();
                };
                selectFields.add(agg.as(DSL.name(safeAlias)));
            }
        }

        if (selectFields.isEmpty()) {
            selectFields.add(DSL.count().as(DSL.name("COUNT(*)")));
        }

        SelectConditionStep<?> query = dsl.select(selectFields)
                .from(fromTable)
                .where(compileFilters(request.filters()));

        SelectSeekStep1<?, ?> finalQuery = !groupFields.isEmpty()
                ? query.groupBy(groupFields).orderBy(selectFields.get(0))
                : query.orderBy(selectFields.get(0));

        int fetchLimit = (request.limit() != null && request.limit() > 0) ? request.limit() : 1000;
        return finalQuery.limit(fetchLimit).getSQL(ParamType.INLINED);
    }

    private Condition compileFilters(List<FilterDefinition> filters) {
        if (filters == null || filters.isEmpty()) return DSL.noCondition();
        Condition condition = DSL.noCondition();
        for (FilterDefinition f : filters) {
            if (f.column() == null || f.operator() == null) continue;
            Field<Object> field = DSL.field(DSL.name(f.column()));
            String op = f.operator().trim().toLowerCase();
            condition = switch (op) {
                case "eq", "=" -> condition.and(field.eq(f.value()));
                case "neq", "!=", "<>" -> condition.and(field.ne(f.value()));
                case "gt", ">" -> condition.and(field.gt(f.value()));
                case "gte", ">=" -> condition.and(field.ge(f.value()));
                case "lt", "<" -> condition.and(field.lt(f.value()));
                case "lte", "<=" -> condition.and(field.le(f.value()));
                case "in" -> (f.value() instanceof Collection<?> col) ? condition.and(field.in(col)) : condition.and(field.eq(f.value()));
                case "like" -> condition.and(field.like("%" + f.value() + "%"));
                default -> condition;
            };
        }
        return condition;
    }
}
