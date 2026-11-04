package com.ushdrat.platform.ingestion.connector;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import de.siegmar.fastcsv.writer.CsvWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.*;

@Component
public class StreamingJdbcExtractor {

    private static final Logger log = LoggerFactory.getLogger(StreamingJdbcExtractor.class);

    private final DuckDbTemplate duckDbTemplate;

    public StreamingJdbcExtractor(DuckDbTemplate duckDbTemplate) {
        this.duckDbTemplate = duckDbTemplate;
    }

    public String quoteIdentifier(Integer dbType, String identifier) {
        if (identifier == null) return "";
        // Sanitize identifier to prevent injection
        String sanitized = identifier.replace("\"", "").replace("`", "").replace("[", "").replace("]", "").replace(";", "");
        return switch (dbType) {
            case 4 -> "`" + sanitized + "`"; // MySQL
            case 6 -> "[" + sanitized + "]";  // MSSQL
            default -> "\"" + sanitized + "\""; // PostgreSQL, SQLite
        };
    }

    public long extractTableToParquet(String jdbcUrl, Integer dbType, String tableName, Path targetParquetPath) throws SQLException, IOException {
        String quotedTable = quoteIdentifier(dbType, tableName);
        String sql = "SELECT * FROM " + quotedTable;
        return extractQueryToParquet(jdbcUrl, sql, targetParquetPath);
    }

    public long extractQueryToParquet(String jdbcUrl, String sql, Path targetParquetPath) throws SQLException, IOException {
        Path tempCsvPath = Files.createTempFile("jdbc_stream_", ".csv");
        try {
            DriverManager.setLoginTimeout(5);
            try (Connection conn = DriverManager.getConnection(jdbcUrl);
                 PreparedStatement stmt = conn.prepareStatement(sql, ResultSet.TYPE_FORWARD_ONLY, ResultSet.CONCUR_READ_ONLY)) {

                stmt.setFetchSize(5000); // Bounded cursor fetch
                try (ResultSet rs = stmt.executeQuery();
                     BufferedWriter writer = Files.newBufferedWriter(tempCsvPath);
                     CsvWriter csvWriter = CsvWriter.builder().build(writer)) {

                    ResultSetMetaData meta = rs.getMetaData();
                    int columnCount = meta.getColumnCount();

                    // Header row
                    String[] header = new String[columnCount];
                    for (int i = 1; i <= columnCount; i++) {
                        header[i - 1] = meta.getColumnLabel(i);
                    }
                    csvWriter.writeRecord(header);

                    // Stream records
                    String[] row = new String[columnCount];
                    while (rs.next()) {
                        for (int i = 1; i <= columnCount; i++) {
                            row[i - 1] = rs.getString(i);
                        }
                        csvWriter.writeRecord(row);
                    }
                }
            }

            // Materialize CSV to ZSTD-compressed Parquet via DuckDB
            if (targetParquetPath.getParent() != null) {
                Files.createDirectories(targetParquetPath.getParent());
            }

            String copySql = String.format(
                    "COPY (SELECT * FROM read_csv_auto('%s', header=true)) TO '%s' (FORMAT PARQUET, COMPRESSION ZSTD);",
                    tempCsvPath.toAbsolutePath(),
                    targetParquetPath.toAbsolutePath()
            );

            duckDbTemplate.execute(copySql);

            // Get exact row count from Parquet metadata
            String countSql = String.format("SELECT COALESCE(SUM(num_rows), 0)::BIGINT AS total FROM parquet_file_metadata('%s');", targetParquetPath.toAbsolutePath());
            Long rowCount = duckDbTemplate.query(countSql, rs -> rs.next() ? rs.getLong("total") : 0L);

            log.info("Successfully extracted JDBC dataset to Parquet: {} rows at {}", rowCount, targetParquetPath);
            return rowCount != null ? rowCount : 0L;

        } finally {
            try {
                Files.deleteIfExists(tempCsvPath);
            } catch (Exception ignored) {}
        }
    }
}

