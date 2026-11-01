package com.ushdrat.platform.ingestion.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "organisation_unit_level")
public class OrgUnitLevelEntity {

    @Id
    private Long id; // Explicit IDs (1=State, 2=LGA, 3=Ward, 4=Facility)

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "level_number", nullable = false)
    private Integer levelNumber;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public OrgUnitLevelEntity() {}

    public OrgUnitLevelEntity(Long id, String name, Integer levelNumber) {
        this.id = id;
        this.name = name;
        this.levelNumber = levelNumber;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getLevelNumber() { return levelNumber; }
    public void setLevelNumber(Integer levelNumber) { this.levelNumber = levelNumber; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

