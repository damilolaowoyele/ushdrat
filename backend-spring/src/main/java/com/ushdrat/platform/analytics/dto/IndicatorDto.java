package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class IndicatorDto {

    private Long id;
    private String name;
    private String description;
    private Object numerator;
    private Object denominator;
    private Double factor = 100.0;
    private Object thresholds;

    @JsonProperty("category_id")
    @JsonAlias({"categoryId", "category_id"})
    private Long categoryId;

    @JsonProperty("is_active")
    @JsonAlias({"isActive", "is_active", "status"})
    private Boolean isActive = true;

    @JsonProperty("created_by")
    @JsonAlias({"createdBy", "created_by"})
    private Long createdBy;

    @JsonProperty("created_at")
    @JsonAlias({"createdAt", "created_at"})
    private LocalDateTime createdAt;

    public IndicatorDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Object getNumerator() { return numerator; }
    public void setNumerator(Object numerator) { this.numerator = numerator; }

    public Object getDenominator() { return denominator; }
    public void setDenominator(Object denominator) { this.denominator = denominator; }

    public Double getFactor() { return factor; }
    public void setFactor(Double factor) { this.factor = factor; }

    public Object getThresholds() { return thresholds; }
    public void setThresholds(Object thresholds) { this.thresholds = thresholds; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public void setStatus(Object status) {
        if (status instanceof Boolean b) {
            this.isActive = b;
        } else if (status instanceof String s) {
            this.isActive = "Active".equalsIgnoreCase(s) || "true".equalsIgnoreCase(s);
        }
    }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

