package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class OrganisationMappingDto {

    private Long id;
    private String name;

    @JsonProperty("file_name")
    @JsonAlias({"fileName", "file_name"})
    private String fileName;

    @JsonProperty("column_definitions")
    @JsonAlias({"columnDefinitions", "column_definitions"})
    private String columnDefinitions;

    @JsonProperty("is_active")
    @JsonAlias({"isActive", "is_active"})
    private Boolean isActive = true;

    @JsonProperty("created_by")
    @JsonAlias({"createdBy", "created_by"})
    private Long createdBy;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    public OrganisationMappingDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getColumnDefinitions() { return columnDefinitions; }
    public void setColumnDefinitions(String columnDefinitions) { this.columnDefinitions = columnDefinitions; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

