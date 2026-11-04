package com.ushdrat.platform.identity.security;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import com.ushdrat.platform.identity.domain.TeamShareEntity;
import com.ushdrat.platform.identity.domain.UserShareEntity;
import com.ushdrat.platform.identity.repository.TeamShareRepository;
import com.ushdrat.platform.identity.repository.UserShareRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component("accessEvaluator")
public class ResourceAccessEvaluator {

    private final UserShareRepository userShareRepository;
    private final TeamShareRepository teamShareRepository;
    private final DatasetRepository datasetRepository;

    public ResourceAccessEvaluator(
            UserShareRepository userShareRepository,
            TeamShareRepository teamShareRepository,
            @Lazy DatasetRepository datasetRepository) {
        this.userShareRepository = userShareRepository;
        this.teamShareRepository = teamShareRepository;
        this.datasetRepository = datasetRepository;
    }

    public boolean canAccess(Long resourceId, String resourceType, String requiredRole) {
        return canAccess(SecurityContextHolder.getContext().getAuthentication(), resourceId, resourceType, requiredRole);
    }

    public boolean canAccess(Authentication auth, Long resourceId, String resourceType, String requiredRole) {
        int minRoleLevel = switch (requiredRole.toUpperCase()) {
            case "READ", "VIEW" -> 1;
            case "WRITE", "EDIT" -> 2;
            case "ADMIN", "DELETE" -> 3;
            default -> 1;
        };

        // Public dataset read access (accessible even when unauthenticated)
        if ("dataset".equalsIgnoreCase(resourceType) && resourceId != null && minRoleLevel <= 1) {
            Optional<DatasetEntity> datasetOpt = datasetRepository.findById(resourceId);
            if (datasetOpt.isPresent() && Boolean.TRUE.equals(datasetOpt.get().getIsPublic())) {
                return true;
            }
        }

        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }

        Object principalObj = auth.getPrincipal();
        if (!(principalObj instanceof UshdratUserPrincipal principal)) {
            return false;
        }

        // 1. Superuser Administrator full bypass
        for (GrantedAuthority ga : principal.getAuthorities()) {
            if ("ROLE_ADMIN".equalsIgnoreCase(ga.getAuthority())) {
                return true;
            }
        }

        // 2. Resource ownership & public status
        if ("dataset".equalsIgnoreCase(resourceType) && resourceId != null) {
            Optional<DatasetEntity> datasetOpt = datasetRepository.findById(resourceId);
            if (datasetOpt.isPresent()) {
                DatasetEntity dataset = datasetOpt.get();
                Long ownerId = dataset.getUserId() != null ? dataset.getUserId() : dataset.getCreatedBy();
                if (ownerId != null && ownerId.equals(principal.userId())) {
                    return true;
                }
                if (minRoleLevel <= 1 && Boolean.TRUE.equals(dataset.getIsPublic())) {
                    return true;
                }
            }
        }

        // 3. Direct User Share evaluation
        Optional<UserShareEntity> userShare = userShareRepository.findByItemIdAndItemTypeAndUserId(
                resourceId, resourceType, principal.userId()
        );
        if (userShare.isPresent() && userShare.get().getRole() >= minRoleLevel) {
            return true;
        }

        // 4. Team Share evaluation
        if (principal.teamIds() != null && !principal.teamIds().isEmpty()) {
            for (Long teamId : principal.teamIds()) {
                Optional<TeamShareEntity> teamShare = teamShareRepository.findByItemIdAndItemTypeAndTeamId(
                        resourceId, resourceType, teamId
                );
                if (teamShare.isPresent() && teamShare.get().getRole() >= minRoleLevel) {
                    return true;
                }
            }
        }

        return false;
    }
}
