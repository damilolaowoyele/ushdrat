package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class TestConnectionResponseDto {

    private String status;
    private String message;
    private List<String> tables;

    public TestConnectionResponseDto() {}

    public TestConnectionResponseDto(String status, String message, List<String> tables) {
        this.status = status;
        this.message = message;
        this.tables = tables;
    }

    public static TestConnectionResponseDto success(String message, List<String> tables) {
        return new TestConnectionResponseDto("success", message, tables);
    }

    public static TestConnectionResponseDto error(String message) {
        return new TestConnectionResponseDto("error", message, null);
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public List<String> getTables() { return tables; }
    public void setTables(List<String> tables) { this.tables = tables; }
}

