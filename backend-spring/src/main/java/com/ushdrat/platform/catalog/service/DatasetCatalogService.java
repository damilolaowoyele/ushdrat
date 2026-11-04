package com.ushdrat.platform.catalog.service;

import com.ushdrat.platform.catalog.domain.*;
import com.ushdrat.platform.catalog.dto.*;
import com.ushdrat.platform.catalog.repository.*;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.dto.UserDto;
import com.ushdrat.platform.identity.repository.UserRepository;
import com.ushdrat.platform.identity.security.ResourceAccessEvaluator;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.AuthService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DatasetCatalogService {

    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final ColumnRepository columnRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final DatasetTagRepository datasetTagRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final ResourceAccessEvaluator accessEvaluator;

    public DatasetCatalogService(
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            ColumnRepository columnRepository,
            CategoryRepository categoryRepository,
            TagRepository tagRepository,
            DatasetTagRepository datasetTagRepository,
            UserRepository userRepository,
            AuthService authService,
            ResourceAccessEvaluator accessEvaluator) {
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.columnRepository = columnRepository;
        this.categoryRepository = categoryRepository;
        this.tagRepository = tagRepository;
        this.datasetTagRepository = datasetTagRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.accessEvaluator = accessEvaluator;
    }

    public PaginatedResponseDto<DatasetDto> listDatasets(BaseQueryRequest query, UshdratUserPrincipal principal) {
        boolean isAdmin = principal != null && principal.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));

        Specification<DatasetEntity> spec = (root, q, cb) -> {
            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();
            predicates.add(cb.or(cb.isNull(root.get("deleted")), cb.isFalse(root.get("deleted"))));

            // Visibility / Multi-tenancy access control
            if (!isAdmin) {
                if (principal == null) {
                    predicates.add(cb.isTrue(root.get("isPublic")));
                } else {
                    predicates.add(cb.or(
                            cb.isTrue(root.get("isPublic")),
                            cb.equal(root.get("userId"), principal.userId()),
                            cb.equal(root.get("createdBy"), principal.userId())
                    ));
                }
            }

            // Filtering
            if (query.filters() != null) {
                if (query.filters().containsKey("category_id")) {
                    try {
                        Long catId = Long.parseLong(query.filters().get("category_id"));
                        predicates.add(cb.equal(root.get("categoryId"), catId));
                    } catch (NumberFormatException ignored) {}
                }
                if (query.filters().containsKey("is_public")) {
                    boolean isPub = Boolean.parseBoolean(query.filters().get("is_public"));
                    predicates.add(cb.equal(root.get("isPublic"), isPub));
                }
            }

            // Searching
            if (query.searches() != null && !query.searches().isEmpty()) {
                List<jakarta.persistence.criteria.Predicate> searchPredicates = new ArrayList<>();
                for (Map.Entry<String, String> entry : query.searches().entrySet()) {
                    String pattern = "%" + entry.getValue().toLowerCase() + "%";
                    if ("name".equalsIgnoreCase(entry.getKey())) {
                        searchPredicates.add(cb.like(cb.lower(root.get("name")), pattern));
                    } else if ("description".equalsIgnoreCase(entry.getKey())) {
                        searchPredicates.add(cb.like(cb.lower(root.get("description")), pattern));
                    } else if ("all".equalsIgnoreCase(entry.getKey()) || "q".equalsIgnoreCase(entry.getKey())) {
                        searchPredicates.add(cb.like(cb.lower(root.get("name")), pattern));
                        searchPredicates.add(cb.like(cb.lower(root.get("description")), pattern));
                    }
                }
                if (!searchPredicates.isEmpty()) {
                    predicates.add(cb.or(searchPredicates.toArray(new jakarta.persistence.criteria.Predicate[0])));
                }
            }

            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        Pageable pageable = query.pageable();
        Page<DatasetEntity> page = datasetRepository.findAll(spec, pageable);

        List<DatasetDto> dtos = new ArrayList<>();
        for (DatasetEntity entity : page.getContent()) {
            boolean hasAccess = isAdmin || Boolean.TRUE.equals(entity.getIsPublic())
                    || (principal != null && principal.userId().equals(entity.getUserId()))
                    || (principal != null && accessEvaluator.canAccess(entity.getId(), "dataset", "READ"));

            if (hasAccess) {
                dtos.add(toDatasetDto(entity));
            }
        }

        return new PaginatedResponseDto<>(page.getTotalElements(), page.getNumber() + 1, dtos);
    }

    public DatasetDto getDatasetById(Long id, UshdratUserPrincipal principal) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dataset", id));

        boolean isAdmin = principal != null && principal.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));
        boolean hasAccess = isAdmin || Boolean.TRUE.equals(entity.getIsPublic())
                || (principal != null && principal.userId().equals(entity.getUserId()))
                || (principal != null && accessEvaluator.canAccess(id, "dataset", "READ"));

        if (!hasAccess) {
            throw new AccessDeniedException("Access denied to dataset #" + id);
        }

        return toDatasetDto(entity);
    }

    public DatasetEntity getEntityBySlug(String slug) {
        return datasetRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Dataset with slug '" + slug + "' not found"));
    }

    @Transactional
    public DatasetDto updateDataset(Long id, DatasetDto dto, UshdratUserPrincipal principal) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dataset", id));

        if (dto.name() != null && !dto.name().isBlank()) entity.setName(dto.name());
        if (dto.description() != null) entity.setDescription(dto.description());
        if (dto.isPublic() != null) entity.setIsPublic(dto.isPublic());
        if (dto.categoryId() != null) entity.setCategoryId(dto.categoryId());
        if (dto.source() != null) entity.setSource(dto.source());
        entity.setUpdatedAt(LocalDateTime.now());
        if (principal != null) entity.setUpdatedBy(principal.userId());

        DatasetEntity updated = datasetRepository.save(entity);
        return toDatasetDto(updated);
    }

    @Transactional
    public void deleteDataset(Long id, UshdratUserPrincipal principal) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dataset", id));
        entity.setDeleted(true);
        entity.setUpdatedAt(LocalDateTime.now());
        if (principal != null) entity.setUpdatedBy(principal.userId());
        datasetRepository.save(entity);
    }

    public String generateUniqueSlug(String name) {
        String baseSlug = (name != null ? name : "dataset").toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");
        if (baseSlug.isBlank()) baseSlug = "dataset";
        String candidate = baseSlug;
        int counter = 1;
        while (datasetRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + counter++;
        }
        return candidate;
    }

    public DatasetDto toDatasetDto(DatasetEntity entity) {
        Optional<DatasetFileEntity> latestFile = datasetFileRepository.findFirstByDatasetIdOrderByCreatedAtDesc(entity.getId());
        String versionCode = latestFile.map(DatasetFileEntity::getVersionCode).orElse(null);
        Long rowCount = latestFile.map(DatasetFileEntity::getRows).orElse(entity.getRows() != null ? entity.getRows() : 0L);

        String categoryName = null;
        if (entity.getCategoryId() != null) {
            categoryName = categoryRepository.findById(entity.getCategoryId())
                    .map(CategoryEntity::getName)
                    .orElse(null);
        }

        return new DatasetDto(
                entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getIsPublic(),
                entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null,
                entity.getUpdatedAt() != null ? entity.getUpdatedAt().toString() : null,
                entity.getUserId() != null ? entity.getUserId() : entity.getCreatedBy(),
                entity.getCategoryId(),
                categoryName,
                entity.getSource(),
                entity.getSlug(),
                entity.getUid(),
                entity.getConnectionId(),
                entity.getTableName(),
                entity.getDataSourceTypeId(),
                null,
                entity.getExtras(),
                versionCode,
                rowCount
        );
    }
}

