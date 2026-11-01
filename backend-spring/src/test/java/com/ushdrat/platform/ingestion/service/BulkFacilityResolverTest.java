package com.ushdrat.platform.ingestion.service;

import com.ushdrat.platform.ingestion.domain.OrganisationUnitEntity;
import com.ushdrat.platform.ingestion.repository.OrganisationUnitRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

class BulkFacilityResolverTest {

    @Test
    @DisplayName("REQ-MFL-01 & REQ-ETL-01: Pre-warms cache and resolves facility codes in O(1) time (retiring D34)")
    void testCacheAndResolve() {
        JdbcTemplate jdbcTemplate = Mockito.mock(JdbcTemplate.class);
        OrganisationUnitRepository repo = Mockito.mock(OrganisationUnitRepository.class);

        OrganisationUnitEntity f1 = new OrganisationUnitEntity();
        f1.setId(101L);
        f1.setOrganisationUnitCode("FAC_BAUCHI_001");
        f1.setName("Bauchi Specialist Hospital");

        OrganisationUnitEntity f2 = new OrganisationUnitEntity();
        f2.setId(102L);
        f2.setOrganisationUnitCode("FAC_AZARE_002");
        f2.setName("Azare General Hospital");

        when(repo.findAll()).thenReturn(List.of(f1, f2));

        BulkFacilityResolver resolver = new BulkFacilityResolver(jdbcTemplate, repo);

        assertEquals(2, resolver.getCacheSize());
        assertEquals(101L, resolver.resolveFacilityId("FAC_BAUCHI_001"));
        assertEquals(102L, resolver.resolveFacilityId("FAC_AZARE_002"));
        assertNull(resolver.resolveFacilityId("NON_EXISTENT_CODE"));

        // Dynamic registration
        resolver.putFacility("NEW_FAC_003", 103L);
        assertEquals(103L, resolver.resolveFacilityId("NEW_FAC_003"));
    }
}

