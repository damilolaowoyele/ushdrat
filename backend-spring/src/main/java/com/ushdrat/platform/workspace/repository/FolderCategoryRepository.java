package com.ushdrat.platform.workspace.repository;

import com.ushdrat.platform.workspace.domain.FolderCategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FolderCategoryRepository extends JpaRepository<FolderCategoryEntity, Long> {
    List<FolderCategoryEntity> findByUserId(Long userId);
    Optional<FolderCategoryEntity> findByUserIdAndName(Long userId, String name);
    boolean existsByUserIdAndName(Long userId, String name);
}

