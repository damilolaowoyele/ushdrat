package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.UserShareEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserShareRepository extends JpaRepository<UserShareEntity, Long> {
    List<UserShareEntity> findByItemIdAndItemType(Long itemId, String itemType);
    List<UserShareEntity> findByUserId(Long userId);
    Optional<UserShareEntity> findByItemIdAndItemTypeAndUserId(Long itemId, String itemType, Long userId);
    void deleteByItemIdAndItemTypeAndUserId(Long itemId, String itemType, Long userId);
}

