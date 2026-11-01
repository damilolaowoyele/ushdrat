package com.ushdrat.platform.ingestion.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "period_type")
public class PeriodTypeEntity {

    @Id
    private Long id; // Explicit preserved IDs (1=Daily, 2=Weekly, 3=Monthly, 4=Quarterly, 5=Yearly, 6=SixMonthly, 7=Bimonthly)

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public PeriodTypeEntity() {}

    public PeriodTypeEntity(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

