package com.ushdrat.platform.analytics.duckdb;

public class DuckDbExecutionException extends RuntimeException {
    public DuckDbExecutionException(String message) {
        super(message);
    }

    public DuckDbExecutionException(String message, Throwable cause) {
        super(message, cause);
    }
}

