package com.ushdrat.platform.catalog.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "app_lookup")
public class AppLookupEntity {

    @Id
    private Long id; // Explicit preserved IDs for Lookups (REQ-SEED-02)

    @Column(nullable = false, length = 100)
    private String category;

    @Column(nullable = false, length = 255)
    private String value;

    @Column
    private Boolean active = true;

    public AppLookupEntity() {}

    public AppLookupEntity(Long id, String category, String value, Boolean active) {
        this.id = id;
        this.category = category;
        this.value = value;
        this.active = active;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}

