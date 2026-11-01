package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.TeamUserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TeamUserRepository extends JpaRepository<TeamUserEntity, Long> {
    List<TeamUserEntity> findByTeamId(Long teamId);
    List<TeamUserEntity> findByUserId(Long userId);
    boolean existsByTeamIdAndUserId(Long teamId, Long userId);
}

