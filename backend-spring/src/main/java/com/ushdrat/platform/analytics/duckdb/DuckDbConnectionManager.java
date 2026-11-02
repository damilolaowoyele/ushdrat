package com.ushdrat.platform.analytics.duckdb;

import org.duckdb.DuckDBConnection;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

@Component
public class DuckDbConnectionManager {

    @Value("${ushdrat.duckdb.memory-limit:2GB}")
    private String memoryLimit = "2GB";

    @Value("${ushdrat.duckdb.threads:4}")
    private int maxThreads = 4;

    @Value("${ushdrat.duckdb.temp-dir:/tmp/duckdb_spill}")
    private String tempDirectory = "/tmp/duckdb_spill";

    private DuckDBConnection sharedReadOnlyConnection;

    @PostConstruct
    public synchronized void initialize() throws SQLException {
        // Ensure spill directory exists
        try {
            File spillDir = new File(tempDirectory);
            if (!spillDir.exists()) {
                spillDir.mkdirs();
            }
        } catch (Exception ignored) {}

        Connection conn = DriverManager.getConnection("jdbc:duckdb:");
        this.sharedReadOnlyConnection = (DuckDBConnection) conn;

        try (Statement stmt = sharedReadOnlyConnection.createStatement()) {
            stmt.execute("SET memory_limit = '" + memoryLimit + "';");
            stmt.execute("SET threads = " + maxThreads + ";");
            stmt.execute("SET temp_directory = '" + tempDirectory + "';");
            stmt.execute("SET preserve_insertion_order = false;");
            stmt.execute("SET enable_progress_bar = false;");
        }
    }

    public synchronized Connection createQueryConnection() throws SQLException {
        if (sharedReadOnlyConnection == null || sharedReadOnlyConnection.isClosed()) {
            initialize();
        }
        return sharedReadOnlyConnection.duplicate();
    }

    @PreDestroy
    public synchronized void shutdown() {
        try {
            if (sharedReadOnlyConnection != null && !sharedReadOnlyConnection.isClosed()) {
                sharedReadOnlyConnection.close();
            }
        } catch (SQLException ignored) {}
    }
}

