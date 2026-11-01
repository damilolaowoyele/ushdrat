package com.ushdrat.platform.workspace.repository;

import com.ushdrat.platform.workspace.domain.FolderItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FolderItemRepository extends JpaRepository<FolderItemEntity, Long> {
    List<FolderItemEntity> findByUserId(Long userId);
    List<FolderItemEntity> findByFolderId(Long folderId);
    Optional<FolderItemEntity> findByFolderIdAndItemIdAndItemType(Long folderId, Long itemId, String itemType);
    void deleteByFolderIdAndItemIdAndItemType(Long folderId, Long itemId, String itemType);
}

