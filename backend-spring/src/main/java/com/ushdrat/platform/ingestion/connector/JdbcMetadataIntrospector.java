package com.ushdrat.platform.ingestion.connector;

import org.springframework.stereotype.Component;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class JdbcMetadataIntrospector {

    public String buildJdbcUrl(Integer dbType, String host, Integer port, String database, String username, String password) {
        if (dbType == null) {
            throw new IllegalArgumentException("db_type cannot be null");
        }
        String encodedUser = username != null ? URLEncoder.encode(username, StandardCharsets.UTF_8) : "";
        String encodedPass = password != null ? URLEncoder.encode(password, StandardCharsets.UTF_8) : "";
        int safePort = (port != null && port > 0) ? port : getDefaultPort(dbType);

        return switch (dbType) {
            case 3 -> // PostgreSQL
                String.format("jdbc:postgresql://%s:%d/%s?user=%s&password=%s&loginTimeout=5&socketTimeout=30",
                        host, safePort, database, encodedUser, encodedPass);
            case 4 -> // MySQL
                String.format("jdbc:mysql://%s:%d/%s?user=%s&password=%s&connectTimeout=5000&socketTimeout=30000",
                        host, safePort, database, encodedUser, encodedPass);
            case 5 -> // SQLite
                String.format("jdbc:sqlite:%s", database);
            case 6 -> // Microsoft SQL Server
                String.format("jdbc:sqlserver://%s:%d;databaseName=%s;user=%s;password=%s;loginTimeout=5;socketTimeout=30000;encrypt=false;",
                        host, safePort, database, encodedUser, encodedPass);
            default -> throw new IllegalArgumentException("Unsupported database type: " + dbType);
        };
    }

    private int getDefaultPort(int dbType) {
        return switch (dbType) {
            case 3 -> 5432;
            case 4 -> 3306;
            case 6 -> 1433;
            default -> 0;
        };
    }

    public List<String> listTables(String jdbcUrl) throws SQLException {
        List<String> tables = new ArrayList<>();
        DriverManager.setLoginTimeout(5);
        try (Connection conn = DriverManager.getConnection(jdbcUrl);
             ResultSet rs = conn.getMetaData().getTables(null, null, "%", new String[]{"TABLE", "VIEW"})) {
            while (rs.next()) {
                String tableName = rs.getString("TABLE_NAME");
                if (tableName != null && !tableName.startsWith("pg_") && !tableName.startsWith("sql_") && !tableName.startsWith("information_schema")) {
                    tables.add(tableName);
                }
            }
        }
        return tables;
    }

    public List<Map<String, Object>> listColumns(String jdbcUrl, String tableName) throws SQLException {
        List<Map<String, Object>> columns = new ArrayList<>();
        DriverManager.setLoginTimeout(5);
        try (Connection conn = DriverManager.getConnection(jdbcUrl);
             ResultSet rs = conn.getMetaData().getColumns(null, null, tableName, "%")) {
            while (rs.next()) {
                Map<String, Object> col = new HashMap<>();
                col.put("column_name", rs.getString("COLUMN_NAME"));
                col.put("data_type", rs.getString("TYPE_NAME"));
                col.put("column_size", rs.getInt("COLUMN_SIZE"));
                col.put("is_nullable", rs.getString("IS_NULLABLE"));
                columns.add(col);
            }
        }
        return columns;
    }
}

