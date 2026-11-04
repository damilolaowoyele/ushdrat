package com.ushdrat.platform.analytics.duckdb;

import org.springframework.stereotype.Component;

import java.sql.*;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class DuckDbTemplate {

    private final DuckDbConnectionManager connectionManager;

    public DuckDbTemplate(DuckDbConnectionManager connectionManager) {
        this.connectionManager = connectionManager;
    }

    @FunctionalInterface
    public interface ResultSetExtractor<T> {
        T extractData(ResultSet rs) throws SQLException;
    }

    @FunctionalInterface
    public interface ConnectionCallback<T> {
        T doInConnection(Connection conn) throws SQLException;
    }

    public <T> T executeInConnection(ConnectionCallback<T> callback) {
        try (Connection conn = connectionManager.createQueryConnection()) {
            return callback.doInConnection(conn);
        } catch (SQLException e) {
            throw new DuckDbExecutionException("Failed executing DuckDB connection callback", e);
        }
    }

    public <T> T query(String sql, ResultSetExtractor<T> extractor) {
        try (Connection conn = connectionManager.createQueryConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            return extractor.extractData(rs);
        } catch (SQLException e) {
            throw new DuckDbExecutionException("Failed executing DuckDB query: " + sql, e);
        }
    }

    public List<Map<String, Object>> queryForList(String sql) {
        return query(sql, rs -> {
            List<Map<String, Object>> list = new ArrayList<>();
            ResultSetMetaData metaData = rs.getMetaData();
            int columnCount = metaData.getColumnCount();

            while (rs.next()) {
                Map<String, Object> row = new LinkedHashMap<>();
                for (int i = 1; i <= columnCount; i++) {
                    String colName = metaData.getColumnLabel(i);
                    Object val = rs.getObject(i);
                    row.put(colName, val);
                }
                list.add(row);
            }
            return list;
        });
    }

    public void execute(String sql) {
        try (Connection conn = connectionManager.createQueryConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute(sql);
        } catch (SQLException e) {
            throw new DuckDbExecutionException("Failed executing DuckDB statement: " + sql, e);
        }
    }
}

