package com.ushdrat.platform.ingestion.connector;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JdbcMetadataIntrospectorTest {

    private final JdbcMetadataIntrospector introspector = new JdbcMetadataIntrospector();

    @Test
    @DisplayName("REQ-DBC-01 & REQ-DBC-02: Builds valid PostgreSQL and MySQL JDBC URLs with URL-encoded special characters")
    void testBuildJdbcUrlEncoding() {
        String complexPass = "p@ss#word/123?&=+";
        String pgUrl = introspector.buildJdbcUrl(3, "localhost", 5432, "health_db", "admin_user", complexPass);

        assertTrue(pgUrl.startsWith("jdbc:postgresql://localhost:5432/health_db?"));
        assertTrue(pgUrl.contains("loginTimeout=5"));
        assertTrue(pgUrl.contains("socketTimeout=30"));
        assertTrue(pgUrl.contains("user=admin_user"));
        assertFalse(pgUrl.contains("p@ss#word/123?&=+")); // Must be encoded
        assertTrue(pgUrl.contains("p%40ss%23word%2F123%3F%26%3D%2B"));

        String mysqlUrl = introspector.buildJdbcUrl(4, "remote-host", 3306, "clinic_db", "root", complexPass);
        assertTrue(mysqlUrl.startsWith("jdbc:mysql://remote-host:3306/clinic_db?"));
        assertTrue(mysqlUrl.contains("connectTimeout=5000"));
        assertTrue(mysqlUrl.contains("socketTimeout=30000"));
    }

    @Test
    @DisplayName("REQ-DBC-03: Builds valid SQLite and MSSQL JDBC URLs")
    void testBuildOtherDialects() {
        String sqliteUrl = introspector.buildJdbcUrl(5, null, null, "/var/data/local.db", null, null);
        assertEquals("jdbc:sqlite:/var/data/local.db", sqliteUrl);

        String mssqlUrl = introspector.buildJdbcUrl(6, "sqlserver.internal", 1433, "clinical", "sa", "SecretPass123");
        assertTrue(mssqlUrl.startsWith("jdbc:sqlserver://sqlserver.internal:1433;databaseName=clinical;"));
        assertTrue(mssqlUrl.contains("loginTimeout=5;"));
        assertTrue(mssqlUrl.contains("encrypt=false;"));
    }

    @Test
    @DisplayName("Rejects unsupported database types")
    void testUnsupportedDbType() {
        assertThrows(IllegalArgumentException.class, () -> introspector.buildJdbcUrl(99, "host", 1234, "db", "u", "p"));
    }
}

