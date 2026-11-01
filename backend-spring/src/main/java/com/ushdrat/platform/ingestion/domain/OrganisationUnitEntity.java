package com.ushdrat.platform.ingestion.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "organisation_unit")
public class OrganisationUnitEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(name = "organisation_unit_code", length = 100)
    private String organisationUnitCode;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "parent_id")
    private Long parentId;

    @Column
    private Long level; // 1=State, 2=LGA, 3=Ward, 4=Facility

    @Column(length = 100)
    private String ownership;

    @Column(name = "level_of_care", length = 100)
    private String levelOfCare;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public OrganisationUnitEntity() {}

    public OrganisationUnitEntity(String name, String code, Long parentId, Long level, String ownership, String levelOfCare) {
        this.name = name;
        this.organisationUnitCode = code;
        this.parentId = parentId;
        this.level = level;
        this.ownership = ownership;
        this.levelOfCare = levelOfCare;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getOrganisationUnitCode() { return organisationUnitCode; }
    public void setOrganisationUnitCode(String code) { this.organisationUnitCode = code; }

    public String getCode() { return organisationUnitCode; }
    public void setCode(String code) { this.organisationUnitCode = code; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }

    public Long getLevel() { return level; }
    public void setLevel(Long level) { this.level = level; }

    public String getOwnership() { return ownership; }
    public void setOwnership(String ownership) { this.ownership = ownership; }

    public String getLevelOfCare() { return levelOfCare; }
    public void setLevelOfCare(String levelOfCare) { this.levelOfCare = levelOfCare; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public Long getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(Long updatedBy) { this.updatedBy = updatedBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

