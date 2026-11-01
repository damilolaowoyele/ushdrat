package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.TeamShareEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamShareRepository extends JpaRepository<TeamShareEntity, Long> {
    List<TeamShareEntity> findByItemIdAndItemType(Long itemId, String itemType);
    List<TeamShareEntity> findByTeamId(Long teamId);
    Optional<TeamShareEntity> findByItemIdAndItemTypeAndTeamId(Long itemId, String itemType, Long teamId);
    void deleteByItemIdAndItemTypeAndTeamId(Long itemId, String itemType, Long teamId);
}

