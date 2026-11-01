package com.ushdrat.platform.workspace.service;

import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.workspace.domain.FolderCategoryEntity;
import com.ushdrat.platform.workspace.domain.FolderItemEntity;
import com.ushdrat.platform.workspace.dto.FolderCategoryDto;
import com.ushdrat.platform.workspace.dto.FolderTreeNodeDto;
import com.ushdrat.platform.workspace.dto.FolderTreeResponseDto;
import com.ushdrat.platform.workspace.repository.FolderCategoryRepository;
import com.ushdrat.platform.workspace.repository.FolderItemRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class FolderService {

    private final FolderCategoryRepository folderCategoryRepository;
    private final FolderItemRepository folderItemRepository;
    private final JdbcTemplate jdbcTemplate;

    public FolderService(
            FolderCategoryRepository folderCategoryRepository,
            FolderItemRepository folderItemRepository,
            JdbcTemplate jdbcTemplate) {
        this.folderCategoryRepository = folderCategoryRepository;
        this.folderItemRepository = folderItemRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public PaginatedResponseDto<FolderCategoryDto> listFolderCategories(Long userId, Pageable pageable) {
        ensureDefaultFolderCategory(userId);
        Page<FolderCategoryEntity> page = folderCategoryRepository.findAll(pageable);
        List<FolderCategoryDto> dtos = page.getContent().stream()
                .filter(fc -> userId == null || userId.equals(fc.getUserId()))
                .map(this::toDto)
                .toList();
        return new PaginatedResponseDto<>(dtos.size(), page.getNumber() + 1, dtos);
    }

    @Transactional
    public FolderCategoryDto createFolderCategory(Long userId, String name) {
        FolderCategoryEntity entity = new FolderCategoryEntity(name != null ? name : "New Folder", userId);
        FolderCategoryEntity saved = folderCategoryRepository.save(entity);
        return toDto(saved);
    }

    @Transactional
    public FolderCategoryDto updateFolderCategory(Long userId, Long id, String name) {
        FolderCategoryEntity entity = folderCategoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FolderCategory", id));
        if (name != null && !name.isBlank()) {
            entity.setName(name);
        }
        entity.setUpdatedAt(LocalDateTime.now());
        FolderCategoryEntity updated = folderCategoryRepository.save(entity);
        return toDto(updated);
    }

    public FolderTreeResponseDto getFolderTree(Long userId) {
        ensureDefaultFolderCategory(userId);
        List<FolderCategoryEntity> categories = folderCategoryRepository.findByUserId(userId);
        List<FolderTreeNodeDto> result = new ArrayList<>();

        for (FolderCategoryEntity category : categories) {
            List<FolderItemEntity> items = folderItemRepository.findByFolderId(category.getId());
            List<FolderTreeNodeDto> childNodes = new ArrayList<>();

            for (FolderItemEntity item : items) {
                String title = resolveItemTitle(item.getItemId(), item.getItemType());
                childNodes.add(FolderTreeNodeDto.itemNode(item.getId(), title, item.getItemId()));
            }

            result.add(FolderTreeNodeDto.categoryNode("c-" + category.getId(), category.getName(), childNodes));
        }

        // Add virtual "Public" category
        List<FolderTreeNodeDto> publicItems = new ArrayList<>();
        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                    "SELECT id, name FROM dataset WHERE is_public = true LIMIT 50"
            );
            for (Map<String, Object> row : rows) {
                Number idNum = (Number) row.get("id");
                String name = (String) row.get("name");
                if (idNum != null && name != null) {
                    publicItems.add(FolderTreeNodeDto.itemNode(idNum.longValue(), name, idNum.longValue()));
                }
            }
        } catch (Exception ignored) {}

        result.add(FolderTreeNodeDto.categoryNode("public-datasets", "Public", publicItems));

        return new FolderTreeResponseDto(result);
    }

    private void ensureDefaultFolderCategory(Long userId) {
        if (userId == null) return;
        List<FolderCategoryEntity> existing = folderCategoryRepository.findByUserId(userId);
        if (existing.isEmpty()) {
            folderCategoryRepository.save(new FolderCategoryEntity("Default", userId));
        }
    }

    private String resolveItemTitle(Long itemId, String itemType) {
        try {
            if ("dataset".equalsIgnoreCase(itemType)) {
                List<String> names = jdbcTemplate.query(
                        "SELECT name FROM dataset WHERE id = ?",
                        (rs, rowNum) -> rs.getString("name"),
                        itemId
                );
                if (!names.isEmpty()) return names.get(0);
            }
        } catch (Exception ignored) {}
        return (itemType != null ? itemType : "Item") + " #" + itemId;
    }

    private FolderCategoryDto toDto(FolderCategoryEntity entity) {
        return new FolderCategoryDto(
                entity.getId(),
                entity.getName(),
                "dataset",
                entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null,
                entity.getUpdatedAt() != null ? entity.getUpdatedAt().toString() : null,
                entity.getUserId(),
                entity.getUserId(),
                "fc-" + entity.getId()
        );
    }
}

