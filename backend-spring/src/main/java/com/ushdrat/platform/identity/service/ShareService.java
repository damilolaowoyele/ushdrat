package com.ushdrat.platform.identity.service;

import com.ushdrat.platform.identity.domain.TeamEntity;
import com.ushdrat.platform.identity.domain.TeamShareEntity;
import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.domain.UserShareEntity;
import com.ushdrat.platform.identity.dto.*;
import com.ushdrat.platform.identity.repository.TeamRepository;
import com.ushdrat.platform.identity.repository.TeamShareRepository;
import com.ushdrat.platform.identity.repository.UserRepository;
import com.ushdrat.platform.identity.repository.UserShareRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ShareService {

    private final UserShareRepository userShareRepository;
    private final TeamShareRepository teamShareRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;

    public ShareService(
            UserShareRepository userShareRepository,
            TeamShareRepository teamShareRepository,
            UserRepository userRepository,
            TeamRepository teamRepository) {
        this.userShareRepository = userShareRepository;
        this.teamShareRepository = teamShareRepository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
    }

    public ShareResponseDto getShares(Long itemId, String itemType) {
        List<UserShareEntity> userShares = userShareRepository.findByItemIdAndItemType(itemId, itemType);
        List<TeamShareEntity> teamShares = teamShareRepository.findByItemIdAndItemType(itemId, itemType);

        List<UserShareDto> uDtos = userShares.stream().map(this::toUserShareDto).toList();
        List<TeamShareDto> tDtos = teamShares.stream().map(this::toTeamShareDto).toList();

        return new ShareResponseDto(uDtos, tDtos);
    }

    @Transactional
    public CreateShareResponseDto saveShares(ShareRequestDto request) {
        List<UserShareDto> savedUsers = new ArrayList<>();
        List<TeamShareDto> savedTeams = new ArrayList<>();

        if (request.sharedWithUsers() != null) {
            for (UserShareDto uDto : request.sharedWithUsers()) {
                Long itemId = uDto.itemId() != null ? uDto.itemId() : request.itemId();
                String itemType = uDto.itemType() != null ? uDto.itemType() : request.itemType();
                if (itemId == null || itemType == null || uDto.userId() == null) continue;

                Optional<UserShareEntity> existing = userShareRepository.findByItemIdAndItemTypeAndUserId(
                        itemId, itemType, uDto.userId()
                );

                UserShareEntity entity;
                if (existing.isPresent()) {
                    entity = existing.get();
                    entity.setRole(uDto.role() != null ? uDto.role() : 1);
                } else {
                    entity = new UserShareEntity(itemId, itemType, uDto.userId(), uDto.role() != null ? uDto.role() : 1);
                }
                UserShareEntity saved = userShareRepository.save(entity);
                savedUsers.add(toUserShareDto(saved));
            }
        }

        if (request.sharedWithTeams() != null) {
            for (TeamShareDto tDto : request.sharedWithTeams()) {
                Long itemId = tDto.itemId() != null ? tDto.itemId() : request.itemId();
                String itemType = tDto.itemType() != null ? tDto.itemType() : request.itemType();
                if (itemId == null || itemType == null || tDto.teamId() == null) continue;

                Optional<TeamShareEntity> existing = teamShareRepository.findByItemIdAndItemTypeAndTeamId(
                        itemId, itemType, tDto.teamId()
                );

                TeamShareEntity entity;
                if (existing.isPresent()) {
                    entity = existing.get();
                    entity.setRole(tDto.role() != null ? tDto.role() : 1);
                } else {
                    entity = new TeamShareEntity(itemId, itemType, tDto.teamId(), tDto.role() != null ? tDto.role() : 1);
                }
                TeamShareEntity saved = teamShareRepository.save(entity);
                savedTeams.add(toTeamShareDto(saved));
            }
        }

        return CreateShareResponseDto.of(savedUsers, savedTeams);
    }

    @Transactional
    public void deleteShare(Long id) {
        deleteShare(id, null);
    }

    @Transactional
    public void deleteShare(Long id, String type) {
        if (id == null) return;
        if ("team".equalsIgnoreCase(type)) {
            teamShareRepository.deleteById(id);
        } else if ("user".equalsIgnoreCase(type)) {
            userShareRepository.deleteById(id);
        } else {
            if (userShareRepository.existsById(id)) {
                userShareRepository.deleteById(id);
            }
            if (teamShareRepository.existsById(id)) {
                teamShareRepository.deleteById(id);
            }
        }
    }

    private UserShareDto toUserShareDto(UserShareEntity entity) {
        String email = null;
        String name = null;
        if (entity.getUserId() != null) {
            Optional<UserEntity> userOpt = userRepository.findById(entity.getUserId());
            if (userOpt.isPresent()) {
                UserEntity u = userOpt.get();
                email = u.getEmail();
                name = (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "");
                name = name.trim();
                if (name.isEmpty()) name = u.getUsername();
            }
        }
        return new UserShareDto(
                entity.getId(),
                entity.getItemId(),
                entity.getItemType(),
                entity.getUserId(),
                entity.getRole(),
                email,
                name
        );
    }

    private TeamShareDto toTeamShareDto(TeamShareEntity entity) {
        String teamName = null;
        if (entity.getTeamId() != null) {
            teamName = teamRepository.findById(entity.getTeamId())
                    .map(TeamEntity::getName)
                    .orElse(null);
        }
        return new TeamShareDto(
                entity.getId(),
                entity.getItemId(),
                entity.getItemType(),
                entity.getTeamId(),
                entity.getRole(),
                teamName
        );
    }
}

