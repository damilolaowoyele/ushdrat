package com.ushdrat.platform.common.bootstrap;

import com.ushdrat.platform.catalog.repository.AppLookupRepository;
import com.ushdrat.platform.catalog.repository.CategoryRepository;
import com.ushdrat.platform.catalog.repository.DataTypeRepository;
import com.ushdrat.platform.common.crypto.WerkzeugScryptPasswordEncoder;
import com.ushdrat.platform.identity.domain.OrganisationEntity;
import com.ushdrat.platform.identity.domain.RoleEntity;
import com.ushdrat.platform.identity.domain.TeamEntity;
import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.repository.*;
import com.ushdrat.platform.ingestion.repository.*;
import com.ushdrat.platform.ingestion.service.BulkFacilityResolver;
import com.ushdrat.platform.scheduler.repository.ScheduledJobRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class PlatformBootstrapRunnerHierarchyTest {

    @Test
    @DisplayName("REQ-SEED-04: Seeds all 844 Bauchi OrganisationUnit hierarchy rows on startup")
    void testSeedBauchiOrganisationHierarchy() {
        UserRepository userRepository = mock(UserRepository.class);
        RoleRepository roleRepository = mock(RoleRepository.class);
        UserRoleRepository userRoleRepository = mock(UserRoleRepository.class);
        OrganisationRepository organisationRepository = mock(OrganisationRepository.class);
        TeamRepository teamRepository = mock(TeamRepository.class);
        TeamUserRepository teamUserRepository = mock(TeamUserRepository.class);
        AppLookupRepository appLookupRepository = mock(AppLookupRepository.class);
        CategoryRepository categoryRepository = mock(CategoryRepository.class);
        DataTypeRepository dataTypeRepository = mock(DataTypeRepository.class);
        PeriodTypeRepository periodTypeRepository = mock(PeriodTypeRepository.class);
        OrgUnitLevelRepository orgUnitLevelRepository = mock(OrgUnitLevelRepository.class);
        OrgUnitAttributeRepository orgUnitAttributeRepository = mock(OrgUnitAttributeRepository.class);
        OrganisationMappingRepository organisationMappingRepository = mock(OrganisationMappingRepository.class);
        OrganisationUnitRepository organisationUnitRepository = mock(OrganisationUnitRepository.class);
        ScheduledJobRepository scheduledJobRepository = mock(ScheduledJobRepository.class);
        WerkzeugScryptPasswordEncoder passwordEncoder = mock(WerkzeugScryptPasswordEncoder.class);
        JdbcTemplate jdbcTemplate = mock(JdbcTemplate.class);
        BulkFacilityResolver bulkFacilityResolver = mock(BulkFacilityResolver.class);

        // Pre-configure mocks so runner progresses through Order 1, 2, 3
        UserEntity admin = new UserEntity();
        admin.setId(1L);
        admin.setEmail("admin@ushdrat.org");
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(admin));
        when(userRepository.save(any())).thenReturn(admin);
        when(roleRepository.findByName(anyString())).thenReturn(Optional.of(new RoleEntity("admin", "Admin")));
        when(roleRepository.save(any())).thenReturn(new RoleEntity("admin", "Admin"));

        OrganisationEntity defaultOrg = new OrganisationEntity();
        defaultOrg.setId(1L);
        defaultOrg.setName("National");
        when(organisationRepository.findByName(anyString())).thenReturn(Optional.of(defaultOrg));
        when(organisationRepository.save(any())).thenReturn(defaultOrg);

        TeamEntity defaultTeam = new TeamEntity();
        defaultTeam.setId(1L);
        defaultTeam.setName("Core Team");
        when(teamRepository.findByNameAndOrganisationId(anyString(), any())).thenReturn(Optional.of(defaultTeam));
        when(teamRepository.save(any())).thenReturn(defaultTeam);

        when(organisationUnitRepository.count()).thenReturn(0L); // Triggers seeding!

        PlatformBootstrapRunner runner = new PlatformBootstrapRunner(
                userRepository,
                roleRepository,
                userRoleRepository,
                organisationRepository,
                teamRepository,
                teamUserRepository,
                appLookupRepository,
                categoryRepository,
                dataTypeRepository,
                periodTypeRepository,
                orgUnitLevelRepository,
                orgUnitAttributeRepository,
                organisationMappingRepository,
                organisationUnitRepository,
                scheduledJobRepository,
                passwordEncoder,
                jdbcTemplate,
                bulkFacilityResolver
        );

        runner.run(new DefaultApplicationArguments());

        // Verify that jdbcTemplate.batchUpdate was called with all 844 records
        @SuppressWarnings("unchecked")
        ArgumentCaptor<List<Object[]>> batchCaptor = ArgumentCaptor.forClass(List.class);
        verify(jdbcTemplate, atLeastOnce()).batchUpdate(anyString(), batchCaptor.capture());

        List<Object[]> capturedArgs = batchCaptor.getValue();
        assertNotNull(capturedArgs);
        assertEquals(844, capturedArgs.size(), "Should parse and insert exactly 844 records from bauchi_organisation_hierarchy.csv");

        // Verify row 1 is State level (Bauchi)
        Object[] row1 = capturedArgs.get(0);
        assertEquals(1L, row1[0]); // id
        assertEquals("Bauchi", row1[1]); // name
        assertNull(row1[3]); // parent_id
        assertEquals(1L, row1[4]); // level

        // Verify bulk facility cache refresh was invoked
        verify(bulkFacilityResolver, atLeastOnce()).refreshCache(organisationUnitRepository);
    }
}
