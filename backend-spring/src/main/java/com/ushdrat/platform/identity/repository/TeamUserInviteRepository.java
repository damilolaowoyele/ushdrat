package com.ushdrat.platform.identity.repository;

import com.ushdrat.platform.identity.domain.TeamUserInviteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamUserInviteRepository extends JpaRepository<TeamUserInviteEntity, Long> {
    Optional<TeamUserInviteEntity> findByInviteCode(String inviteCode);
    List<TeamUserInviteEntity> findByTeamId(Long teamId);
    List<TeamUserInviteEntity> findByEmail(String email);
    Optional<TeamUserInviteEntity> findByTeamIdAndEmail(Long teamId, String email);
}

