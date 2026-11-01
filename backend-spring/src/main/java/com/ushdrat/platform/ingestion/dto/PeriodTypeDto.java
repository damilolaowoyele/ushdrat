package com.ushdrat.platform.ingestion.dto;

public class PeriodTypeDto {

    private Long id;
    private String name;

    public PeriodTypeDto() {}

    public PeriodTypeDto(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}

