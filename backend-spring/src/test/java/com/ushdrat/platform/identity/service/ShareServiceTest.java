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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ShareServiceTest {

    private UserShareRepository userShareRepository;
    private TeamShareRepository teamShareRepository;
    private UserRepository userRepository;
    private TeamRepository teamRepository;
    private ShareService shareService;

    @BeforeEach
    void setUp() {
        userShareRepository = Mockito.mock(UserShareRepository.class);
        teamShareRepository = Mockito.mock(TeamShareRepository.class);
        userRepository = Mockito.mock(UserRepository.class);
        teamRepository = Mockito.mock(TeamRepository.class);

        shareService = new ShareService(userShareRepository, teamShareRepository, userRepository, teamRepository);
    }

    @Test
    @DisplayName("getShares retrieves both user and team shares with resolved names")
    void getSharesReturnsCombinedDto() {
        UserShareEntity uShare = new UserShareEntity(10L, "dataset", 1L, 1);
        TeamShareEntity tShare = new TeamShareEntity(10L, "dataset", 5L, 2);

        when(userShareRepository.findByItemIdAndItemType(10L, "dataset")).thenReturn(List.of(uShare));
        when(teamShareRepository.findByItemIdAndItemType(10L, "dataset")).thenReturn(List.of(tShare));

        UserEntity user = new UserEntity("admin@ushdrat.org", "admin", "hash", "Super", "Admin");
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        TeamEntity team = new TeamEntity(1L, "Epidemiology Core", "Core team", 1L);
        when(teamRepository.findById(5L)).thenReturn(Optional.of(team));

        ShareResponseDto response = shareService.getShares(10L, "dataset");

        assertNotNull(response);
        assertEquals(1, response.usersShare().size());
        assertEquals("Super Admin", response.usersShare().get(0).userName());
        assertEquals("admin@ushdrat.org", response.usersShare().get(0).userEmail());

        assertEquals(1, response.teamsShare().size());
        assertEquals("Epidemiology Core", response.teamsShare().get(0).teamName());
    }

    @Test
    @DisplayName("saveShares updates existing share and creates new shares idempotently")
    void saveSharesIdempotentUpsert() {
        UserShareDto userShareDto = new UserShareDto(null, 10L, "dataset", 2L, 2, null, null);
        TeamShareDto teamShareDto = new TeamShareDto(null, 10L, "dataset", 4L, 1, null);
        ShareRequestDto request = new ShareRequestDto(10L, "dataset", List.of(userShareDto), List.of(teamShareDto));

        // Existing user share gets updated
        UserShareEntity existingUserShare = new UserShareEntity(10L, "dataset", 2L, 1);
        when(userShareRepository.findByItemIdAndItemTypeAndUserId(10L, "dataset", 2L))
                .thenReturn(Optional.of(existingUserShare));
        when(userShareRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Team share is new
        when(teamShareRepository.findByItemIdAndItemTypeAndTeamId(10L, "dataset", 4L))
                .thenReturn(Optional.empty());
        when(teamShareRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        CreateShareResponseDto result = shareService.saveShares(request);

        assertNotNull(result);
        assertEquals(1, result.share().users().size());
        assertEquals(2, result.share().users().get(0).role()); // Updated from 1 to 2

        assertEquals(1, result.share().teams().size());
        assertEquals(1, result.share().teams().get(0).role());
    }
}
