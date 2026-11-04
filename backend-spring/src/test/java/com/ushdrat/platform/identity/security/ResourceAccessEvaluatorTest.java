package com.ushdrat.platform.identity.security;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import com.ushdrat.platform.identity.domain.TeamShareEntity;
import com.ushdrat.platform.identity.domain.UserShareEntity;
import com.ushdrat.platform.identity.repository.TeamShareRepository;
import com.ushdrat.platform.identity.repository.UserShareRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

class ResourceAccessEvaluatorTest {

    private UserShareRepository userShareRepository;
    private TeamShareRepository teamShareRepository;
    private DatasetRepository datasetRepository;
    private ResourceAccessEvaluator evaluator;

    @BeforeEach
    void setUp() {
        userShareRepository = Mockito.mock(UserShareRepository.class);
        teamShareRepository = Mockito.mock(TeamShareRepository.class);
        datasetRepository = Mockito.mock(DatasetRepository.class);
        evaluator = new ResourceAccessEvaluator(userShareRepository, teamShareRepository, datasetRepository);
    }

    @Test
    @DisplayName("Admin superuser with ROLE_ADMIN should have immediate bypass access")
    void adminSuperuserHasFullAccess() {
        UshdratUserPrincipal adminPrincipal = new UshdratUserPrincipal(
                1L, "admin@ushdrat.org", "admin", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_ADMIN")),
                Set.of(1L), Set.of()
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(adminPrincipal, null, adminPrincipal.getAuthorities());

        assertTrue(evaluator.canAccess(auth, 999L, "dataset", "ADMIN"));
        assertTrue(evaluator.canAccess(auth, 999L, "chart", "WRITE"));
    }

    @Test
    @DisplayName("Direct user share grants appropriate permission level")
    void directUserShareGrantsAccess() {
        UshdratUserPrincipal userPrincipal = new UshdratUserPrincipal(
                5L, "user@ushdrat.org", "user5", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_USER")),
                Set.of(1L), Set.of()
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(userPrincipal, null, userPrincipal.getAuthorities());

        // User has role 2 (WRITE) on dataset 10
        UserShareEntity share = new UserShareEntity(10L, "dataset", 5L, 2);
        when(userShareRepository.findByItemIdAndItemTypeAndUserId(10L, "dataset", 5L))
                .thenReturn(Optional.of(share));

        assertTrue(evaluator.canAccess(auth, 10L, "dataset", "READ"));
        assertTrue(evaluator.canAccess(auth, 10L, "dataset", "WRITE"));
        assertFalse(evaluator.canAccess(auth, 10L, "dataset", "ADMIN")); // Requires role 3
    }

    @Test
    @DisplayName("Team share grants permission when user belongs to team")
    void teamShareGrantsAccess() {
        UshdratUserPrincipal teamMemberPrincipal = new UshdratUserPrincipal(
                7L, "member@ushdrat.org", "member7", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_USER")),
                Set.of(1L), Set.of(42L)
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(teamMemberPrincipal, null, teamMemberPrincipal.getAuthorities());

        when(userShareRepository.findByItemIdAndItemTypeAndUserId(20L, "dataset", 7L))
                .thenReturn(Optional.empty());

        // Team 42 has role 1 (READ) on dataset 20
        TeamShareEntity teamShare = new TeamShareEntity(20L, "dataset", 42L, 1);
        when(teamShareRepository.findByItemIdAndItemTypeAndTeamId(20L, "dataset", 42L))
                .thenReturn(Optional.of(teamShare));

        assertTrue(evaluator.canAccess(auth, 20L, "dataset", "READ"));
        assertFalse(evaluator.canAccess(auth, 20L, "dataset", "WRITE"));
    }

    @Test
    @DisplayName("Denies access when neither user share nor team share exists")
    void deniesAccessWhenNoShareExists() {
        UshdratUserPrincipal principal = new UshdratUserPrincipal(
                8L, "anon@ushdrat.org", "anon8", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_USER")),
                Set.of(1L), Collections.emptySet()
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(userShareRepository.findByItemIdAndItemTypeAndUserId(50L, "dataset", 8L))
                .thenReturn(Optional.empty());

        assertFalse(evaluator.canAccess(auth, 50L, "dataset", "READ"));
    }

    @Test
    @DisplayName("Dataset owner has full READ/WRITE/ADMIN access to their own dataset")
    void datasetOwnerHasFullAccess() {
        UshdratUserPrincipal ownerPrincipal = new UshdratUserPrincipal(
                12L, "owner@ushdrat.org", "owner12", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_USER")),
                Set.of(1L), Collections.emptySet()
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(ownerPrincipal, null, ownerPrincipal.getAuthorities());

        DatasetEntity dataset = new DatasetEntity("My Dataset", "desc", 1L, 12L, "my-dataset");
        dataset.setId(100L);
        when(datasetRepository.findById(100L)).thenReturn(Optional.of(dataset));

        assertTrue(evaluator.canAccess(auth, 100L, "dataset", "READ"));
        assertTrue(evaluator.canAccess(auth, 100L, "dataset", "WRITE"));
        assertTrue(evaluator.canAccess(auth, 100L, "dataset", "ADMIN"));
    }

    @Test
    @DisplayName("Public dataset allows READ access to standard non-admin users")
    void publicDatasetAllowsReadAccess() {
        UshdratUserPrincipal otherPrincipal = new UshdratUserPrincipal(
                99L, "other@ushdrat.org", "other99", "pass", true,
                Set.of(new SimpleGrantedAuthority("ROLE_USER")),
                Set.of(1L), Collections.emptySet()
        );
        Authentication auth = new UsernamePasswordAuthenticationToken(otherPrincipal, null, otherPrincipal.getAuthorities());

        DatasetEntity dataset = new DatasetEntity("Public Dataset", "desc", 1L, 12L, "public-dataset");
        dataset.setId(200L);
        dataset.setIsPublic(true);
        when(datasetRepository.findById(200L)).thenReturn(Optional.of(dataset));

        assertTrue(evaluator.canAccess(auth, 200L, "dataset", "READ"));
        assertFalse(evaluator.canAccess(auth, 200L, "dataset", "WRITE"));
    }
}
