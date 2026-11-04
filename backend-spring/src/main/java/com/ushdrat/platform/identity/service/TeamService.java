package com.ushdrat.platform.identity.service;

import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import com.ushdrat.platform.identity.domain.*;
import com.ushdrat.platform.identity.dto.*;
import com.ushdrat.platform.identity.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamUserRepository teamUserRepository;
    private final TeamUserInviteRepository teamUserInviteRepository;
    private final AppOrganisationUserRepository orgUserRepository;
    private final OrganisationRepository organisationRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    public TeamService(
            TeamRepository teamRepository,
            TeamUserRepository teamUserRepository,
            TeamUserInviteRepository teamUserInviteRepository,
            AppOrganisationUserRepository orgUserRepository,
            OrganisationRepository organisationRepository,
            UserRepository userRepository,
            AuthService authService) {
        this.teamRepository = teamRepository;
        this.teamUserRepository = teamUserRepository;
        this.teamUserInviteRepository = teamUserInviteRepository;
        this.orgUserRepository = orgUserRepository;
        this.organisationRepository = organisationRepository;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    public PaginatedResponseDto<TeamDto> listTeams(Pageable pageable) {
        Page<TeamEntity> page = teamRepository.findAll(pageable);
        List<TeamDto> dtos = page.getContent().stream().map(this::toDto).toList();
        return new PaginatedResponseDto<>(page.getTotalElements(), page.getNumber() + 1, dtos);
    }

    public TeamDto getTeamById(Long id) {
        TeamEntity team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
        return toDto(team);
    }

    @Transactional
    public TeamDto createTeam(Long currentUserId, TeamDto dto) {
        Long orgId = dto.organisationId();
        if (orgId == null) {
            // Automatically resolve user's organisation or fall back to default org
            List<AppOrganisationUserEntity> userOrgs = orgUserRepository.findByUserId(currentUserId);
            if (!userOrgs.isEmpty()) {
                orgId = userOrgs.get(0).getOrganisationId();
            } else {
                orgId = organisationRepository.findByName("Health Commission")
                        .map(OrganisationEntity::getId)
                        .orElse(1L);
            }
        }

        TeamEntity team = new TeamEntity(orgId, dto.name(), dto.description(), currentUserId);
        if (dto.isActive() != null) {
            team.setIsActive(dto.isActive());
        }
        TeamEntity saved = teamRepository.save(team);

        // Auto-assign creator as Team Admin (role 1)
        teamUserRepository.save(new TeamUserEntity(saved.getId(), currentUserId, 1));

        return toDto(saved);
    }

    @Transactional
    public TeamDto updateTeam(Long id, TeamDto dto) {
        TeamEntity team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));

        if (dto.name() != null && !dto.name().isBlank()) team.setName(dto.name());
        if (dto.description() != null) team.setDescription(dto.description());
        if (dto.isActive() != null) team.setIsActive(dto.isActive());
        team.setUpdatedAt(LocalDateTime.now());

        TeamEntity updated = teamRepository.save(team);
        return toDto(updated);
    }

    @Transactional
    public void deleteTeam(Long id) {
        teamRepository.deleteById(id);
    }

    public PaginatedResponseDto<TeamUserDto> listTeamUsers(Long teamId) {
        List<TeamUserEntity> members = (teamId != null) 
                ? teamUserRepository.findByTeamId(teamId) 
                : teamUserRepository.findAll();

        List<TeamUserDto> dtos = members.stream().map(m -> {
            UserDto uDto = userRepository.findById(m.getUserId())
                    .map(authService::toUserDto)
                    .orElse(null);

            return new TeamUserDto(
                    m.getId(),
                    m.getTeamId(),
                    m.getUserId(),
                    m.getUserRole(),
                    m.getIsActive(),
                    uDto,
                    m.getCreatedAt() != null ? m.getCreatedAt().toString() : null,
                    m.getUpdatedAt() != null ? m.getUpdatedAt().toString() : null
            );
        }).toList();

        return new PaginatedResponseDto<>(dtos.size(), 1, dtos);
    }

    @Transactional
    public TeamUserInviteDto createTeamInvite(CreateTeamInviteDto dto) {
        if (dto.teamId() == null) {
            throw new IllegalArgumentException("Team ID is required");
        }
        if (dto.email() == null || dto.email().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        // Check if user already exists and is already a member of this team
        userRepository.findByEmail(dto.email().trim()).ifPresent(user -> {
            if (teamUserRepository.existsByTeamIdAndUserId(dto.teamId(), user.getId())) {
                throw new IllegalArgumentException("User " + dto.email() + " is already a member of this team");
            }
        });

        String code = UUID.randomUUID().toString();
        LocalDateTime expiresAt = LocalDateTime.now().plus(7, ChronoUnit.DAYS);
        int role = (dto.userRole() != null) ? dto.userRole() : 2;

        TeamUserInviteEntity invite = new TeamUserInviteEntity(dto.teamId(), dto.email().trim(), role, code, expiresAt);
        TeamUserInviteEntity saved = teamUserInviteRepository.save(invite);

        return new TeamUserInviteDto(
                saved.getId(),
                saved.getTeamId(),
                saved.getEmail(),
                saved.getUserRole(),
                saved.getInviteCode(),
                saved.getStatus(),
                saved.getExpiresAt().toString(),
                saved.getCreatedAt().toString()
        );
    }

    @Transactional
    public TeamUserDto acceptTeamInvite(String token, Long currentUserId) {
        TeamUserInviteEntity invite = teamUserInviteRepository.findByInviteCode(token)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation token not found or invalid"));

        if (invite.getExpiresAt() != null && invite.getExpiresAt().isBefore(LocalDateTime.now())) {
            invite.setStatus("EXPIRED");
            teamUserInviteRepository.save(invite);
            throw new IllegalArgumentException("Invitation has expired");
        }

        Long userId = currentUserId;
        if (userId == null) {
            UserEntity user = userRepository.findByEmail(invite.getEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("User for invited email " + invite.getEmail() + " not found"));
            userId = user.getId();
        }

        if (!teamUserRepository.existsByTeamIdAndUserId(invite.getTeamId(), userId)) {
            TeamUserEntity member = new TeamUserEntity(invite.getTeamId(), userId, invite.getUserRole());
            teamUserRepository.save(member);
        }

        invite.setStatus("ACCEPTED");
        invite.setUpdatedAt(LocalDateTime.now());
        teamUserInviteRepository.save(invite);

        UserDto uDto = userRepository.findById(userId)
                .map(authService::toUserDto)
                .orElse(null);

        return new TeamUserDto(
                invite.getId(),
                invite.getTeamId(),
                userId,
                invite.getUserRole(),
                true,
                uDto,
                invite.getCreatedAt().toString(),
                LocalDateTime.now().toString()
        );
    }

    private TeamDto toDto(TeamEntity entity) {
        return new TeamDto(
                entity.getId(),
                entity.getName(),
                entity.getDescription(),
                entity.getOrganisationId(),
                entity.getIsActive(),
                entity.getCreatedBy(),
                entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null,
                entity.getUpdatedAt() != null ? entity.getUpdatedAt().toString() : null
        );
    }
}

