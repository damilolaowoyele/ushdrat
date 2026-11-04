package com.ushdrat.platform.ingestion.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class OrganisationUnitDto {

    private Long id;
    private String name;

    @JsonProperty("organisation_unit_code")
    @JsonAlias({"organisationUnitCode", "organisation_unit_code", "code"})
    private String organisationUnitCode;

    private Long level;

    @JsonProperty("parent_id")
    @JsonAlias({"parentId", "parent_id"})
    private Long parentId;

    private String ownership;

    @JsonProperty("level_of_care")
    @JsonAlias({"levelOfCare", "level_of_care"})
    private String levelOfCare;

    @JsonProperty("children")
    private List<OrganisationUnitDto> children;

    public OrganisationUnitDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getOrganisationUnitCode() { return organisationUnitCode; }
    public void setOrganisationUnitCode(String code) { this.organisationUnitCode = code; }

    public Long getLevel() { return level; }
    public void setLevel(Long level) { this.level = level; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }

    public String getOwnership() { return ownership; }
    public void setOwnership(String ownership) { this.ownership = ownership; }

    public String getLevelOfCare() { return levelOfCare; }
    public void setLevelOfCare(String levelOfCare) { this.levelOfCare = levelOfCare; }

    public List<OrganisationUnitDto> getChildren() { return children; }
    public void setChildren(List<OrganisationUnitDto> children) { this.children = children; }

    public void addChild(OrganisationUnitDto child) {
        if (this.children == null) {
            this.children = new java.util.ArrayList<>();
        }
        this.children.add(child);
    }
}

