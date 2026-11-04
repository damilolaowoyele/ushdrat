package com.ushdrat.platform.catalog.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;

@Entity
@Table(name = "dataset")
public class DatasetEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = false;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSONB")
    private String extras;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "file_path", length = 500)
    private String filePath;

    private Long rows = 0L;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSONB")
    private String columns;

    @Column(nullable = false, unique = true)
    private String slug;

    private String uid;

    @Column(name = "version_code", length = 50)
    private String versionCode;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;

    private String source;

    private String license;

    private Boolean deleted = false;

    @Column(name = "connection_id")
    private Long connectionId;

    @Column(name = "table_name", length = 200)
    private String tableName;

    @Column(name = "data_source_type_id")
    private Long dataSourceTypeId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public DatasetEntity() {}

    public DatasetEntity(String name, String description, Long categoryId, Long userId, String slug) {
        this.name = name;
        this.description = description;
        this.categoryId = categoryId;
        this.userId = userId;
        this.createdBy = userId;
        this.slug = slug;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Boolean getIsPublic() { return isPublic; }
    public void setIsPublic(Boolean isPublic) { this.isPublic = isPublic; }

    public String getExtras() { return extras; }
    public void setExtras(String extras) { this.extras = extras; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public Long getRows() { return rows; }
    public void setRows(Long rows) { this.rows = rows; }

    public String getColumns() { return columns; }
    public void setColumns(String columns) { this.columns = columns; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getUid() { return uid; }
    public void setUid(String uid) { this.uid = uid; }

    public String getVersionCode() { return versionCode; }
    public void setVersionCode(String versionCode) { this.versionCode = versionCode; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }

    public Long getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(Long updatedBy) { this.updatedBy = updatedBy; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getLicense() { return license; }
    public void setLicense(String license) { this.license = license; }

    public Boolean getDeleted() { return deleted; }
    public void setDeleted(Boolean deleted) { this.deleted = deleted; }

    public Long getConnectionId() { return connectionId; }
    public void setConnectionId(Long connectionId) { this.connectionId = connectionId; }

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }

    public Long getDataSourceTypeId() { return dataSourceTypeId; }
    public void setDataSourceTypeId(Long dataSourceTypeId) { this.dataSourceTypeId = dataSourceTypeId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}

