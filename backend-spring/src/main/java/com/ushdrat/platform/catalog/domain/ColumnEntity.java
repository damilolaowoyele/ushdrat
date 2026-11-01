package com.ushdrat.platform.catalog.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "columns")
public class ColumnEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dataset_file_id", nullable = false)
    private Long datasetFileId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "data_type", length = 50)
    private String dataType;

    @Column(columnDefinition = "TEXT")
    private String expression;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public ColumnEntity() {}

    public ColumnEntity(Long datasetFileId, String name, String dataType) {
        this.datasetFileId = datasetFileId;
        this.name = name;
        this.dataType = dataType;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDatasetFileId() { return datasetFileId; }
    public void setDatasetFileId(Long datasetFileId) { this.datasetFileId = datasetFileId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDataType() { return dataType; }
    public void setDataType(String dataType) { this.dataType = dataType; }

    public String getExpression() { return expression; }
    public void setExpression(String expression) { this.expression = expression; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

