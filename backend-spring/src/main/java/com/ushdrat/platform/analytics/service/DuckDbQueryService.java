package com.ushdrat.platform.analytics.service;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.ingestion.dto.DataPageRequestDto.FilterConditionDto;
import com.ushdrat.platform.ingestion.dto.DataPageResponseDto;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.*;

@Service
public class DuckDbQueryService {

    private final DuckDbTemplate duckDbTemplate;

    private static final Set<String> ALLOWED_OPS = Set.of("=", ">", "<", ">=", "<=", "!=", "<>", "LIKE", "ILIKE", "IN");

    public DuckDbQueryService(DuckDbTemplate duckDbTemplate) {
        this.duckDbTemplate = duckDbTemplate;
    }

    public List<Map<String, Object>> preview(String parquetFilePath, int limit) {
        if (!fileExists(parquetFilePath)) {
            return Collections.emptyList();
        }
        String sql = String.format("SELECT * FROM read_parquet('%s') LIMIT %d;", escapeSqlPath(parquetFilePath), Math.max(1, limit));
        return duckDbTemplate.queryForList(sql);
    }

    public List<Map<String, Object>> getSchema(String parquetFilePath) {
        if (!fileExists(parquetFilePath)) {
            return Collections.emptyList();
        }
        String sql = String.format("DESCRIBE SELECT * FROM read_parquet('%s');", escapeSqlPath(parquetFilePath));
        return duckDbTemplate.queryForList(sql);
    }

    public List<Map<String, Object>> getSummary(String parquetFilePath) {
        if (!fileExists(parquetFilePath)) {
            return Collections.emptyList();
        }
        String sql = String.format("SUMMARIZE SELECT * FROM read_parquet('%s');", escapeSqlPath(parquetFilePath));
        return duckDbTemplate.queryForList(sql);
    }

    public DataPageResponseDto queryData(
            String parquetFilePath,
            int page,
            int pageSize,
            boolean shuffle,
            List<FilterConditionDto> filters,
            Long totalRecords) {
        return queryData(parquetFilePath, page, pageSize, shuffle, filters, totalRecords, null, null);
    }

    public DataPageResponseDto queryData(
            String parquetFilePath,
            int page,
            int pageSize,
            boolean shuffle,
            List<FilterConditionDto> filters,
            Long totalRecords,
            String sortColumn,
            String sortDirection) {

        if (!fileExists(parquetFilePath)) {
            return new DataPageResponseDto("error", Collections.emptyList(), 0L, 0L, 0, page, pageSize, Collections.emptyList());
        }

        String escapedPath = escapeSqlPath(parquetFilePath);
        StringBuilder sql = new StringBuilder();
        sql.append("SELECT * FROM read_parquet('").append(escapedPath).append("')");

        // WHERE Clause
        String whereClause = buildWhereClause(filters);
        sql.append(" WHERE ").append(whereClause);

        // REQ-CAT-03, REQ-CAT-06, Defect D20: In DuckDB SQL, USING SAMPLE must be placed AFTER WHERE and BEFORE ORDER BY / LIMIT
        if (shuffle && pageSize > 0) {
            sql.append(" USING SAMPLE ").append(pageSize).append(" ROWS");
        }

        // ORDER BY Clause
        if (sortColumn != null && !sortColumn.isBlank()) {
            String safeCol = sanitizeIdentifier(sortColumn);
            String dir = ("DESC".equalsIgnoreCase(sortDirection)) ? "DESC" : "ASC";
            sql.append(" ORDER BY ").append(safeCol).append(" ").append(dir);
        }

        // Pagination: LIMIT and OFFSET
        int offset = Math.max(0, (page - 1) * pageSize);
        sql.append(" LIMIT ").append(pageSize).append(" OFFSET ").append(offset).append(";");

        List<Map<String, Object>> rows = duckDbTemplate.queryForList(sql.toString());

        List<String> columnNames = Collections.emptyList();
        if (!rows.isEmpty()) {
            columnNames = new ArrayList<>(rows.get(0).keySet());
        }

        long count = totalRecords != null ? totalRecords : rows.size();
        int totalPages = pageSize > 0 ? (int) Math.ceil((double) count / pageSize) : 1;

        return new DataPageResponseDto(
                "success",
                rows,
                (long) rows.size(),
                count,
                totalPages,
                page,
                pageSize,
                columnNames
        );
    }

    public String buildWhereClause(List<FilterConditionDto> filters) {
        if (filters == null || filters.isEmpty()) {
            return "1=1";
        }

        List<String> conditions = new ArrayList<>();
        for (FilterConditionDto f : filters) {
            if (f.field() == null || f.op() == null || f.value() == null) continue;

            String op = f.op().toUpperCase().trim();
            if (!ALLOWED_OPS.contains(op)) continue;

            String safeField = sanitizeIdentifier(f.field());

            if ("IN".equals(op)) {
                if (f.value() instanceof Collection<?> coll) {
                    List<String> inVals = coll.stream().map(this::formatSqlLiteral).toList();
                    conditions.add(safeField + " IN (" + String.join(", ", inVals) + ")");
                } else if (f.value() instanceof Object[] arr) {
                    List<String> inVals = Arrays.stream(arr).map(this::formatSqlLiteral).toList();
                    conditions.add(safeField + " IN (" + String.join(", ", inVals) + ")");
                }
            } else {
                conditions.add(safeField + " " + op + " " + formatSqlLiteral(f.value()));
            }
        }

        return conditions.isEmpty() ? "1=1" : String.join(" AND ", conditions);
    }

    private boolean fileExists(String path) {
        if (path == null || path.isBlank()) return false;
        return new File(path).exists();
    }

    private String escapeSqlPath(String path) {
        return path.replace("'", "''");
    }

    private String sanitizeIdentifier(String field) {
        String clean = field.replaceAll("[^a-zA-Z0-9_]", "");
        return "\"" + clean + "\"";
    }

    private String formatSqlLiteral(Object val) {
        if (val == null) return "NULL";
        if (val instanceof Number || val instanceof Boolean) {
            return val.toString();
        }
        return "'" + val.toString().replace("'", "''") + "'";
    }
}

