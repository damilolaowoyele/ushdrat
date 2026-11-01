package com.ushdrat.platform.catalog.service;

import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.dto.DatasetDto;
import com.ushdrat.platform.catalog.repository.*;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.repository.UserRepository;
import com.ushdrat.platform.identity.security.ResourceAccessEvaluator;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class DatasetCatalogServiceTest {

    private DatasetRepository datasetRepository;
    private DatasetFileRepository datasetFileRepository;
    private ColumnRepository columnRepository;
    private CategoryRepository categoryRepository;
    private TagRepository tagRepository;
    private DatasetTagRepository datasetTagRepository;
    private UserRepository userRepository;
    private AuthService authService;
    private ResourceAccessEvaluator accessEvaluator;
    private DatasetCatalogService catalogService;

    @BeforeEach
    void setUp() {
        datasetRepository = Mockito.mock(DatasetRepository.class);
        datasetFileRepository = Mockito.mock(DatasetFileRepository.class);
        columnRepository = Mockito.mock(ColumnRepository.class);
        categoryRepository = Mockito.mock(CategoryRepository.class);
        tagRepository = Mockito.mock(TagRepository.class);
        datasetTagRepository = Mockito.mock(DatasetTagRepository.class);
        userRepository = Mockito.mock(UserRepository.class);
        authService = Mockito.mock(AuthService.class);
        accessEvaluator = Mockito.mock(ResourceAccessEvaluator.class);

        catalogService = new DatasetCatalogService(
                datasetRepository,
                datasetFileRepository,
                columnRepository,
                categoryRepository,
                tagRepository,
                datasetTagRepository,
                userRepository,
                authService,
                accessEvaluator
        );
    }

    @Test
    @DisplayName("generateUniqueSlug generates clean lowercase hyphens and appends counter on collision")
    void generateUniqueSlugHandlesCollisions() {
        when(datasetRepository.existsBySlug("bauchi-health-metrics")).thenReturn(true);
        when(datasetRepository.existsBySlug("bauchi-health-metrics-1")).thenReturn(true);
        when(datasetRepository.existsBySlug("bauchi-health-metrics-2")).thenReturn(false);

        String slug = catalogService.generateUniqueSlug("Bauchi Health Metrics!");
        assertEquals("bauchi-health-metrics-2", slug);
    }

    @Test
    @DisplayName("listDatasets returns version_code=null when dataset has no files")
    void listDatasetsWithNoFilesReturnsNullVersion() {
        DatasetEntity ds = new DatasetEntity("Empty Dataset", "Desc", 1L, 1L, "empty-ds");
        ds.setId(10L);
        ds.setIsPublic(true);

        when(datasetRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(ds)));
        when(datasetFileRepository.findFirstByDatasetIdOrderByCreatedAtDesc(10L))
                .thenReturn(Optional.empty());

        PaginatedResponseDto<DatasetDto> result = catalogService.listDatasets(BaseQueryRequest.of(1, 20), null);

        assertNotNull(result);
        assertEquals(1, result.items().size());
        DatasetDto dto = result.items().get(0);
        assertEquals(10L, dto.id());
        assertNull(dto.versionCode());
        assertEquals(0L, dto.rows());
    }

    @Test
    @DisplayName("listDatasets resolves latest file version code and row count")
    void listDatasetsWithFilesResolvesLatestVersion() {
        DatasetEntity ds = new DatasetEntity("Populated Dataset", "Desc", 1L, 1L, "pop-ds");
        ds.setId(20L);
        ds.setIsPublic(true);

        DatasetFileEntity file = new DatasetFileEntity(20L, "pop-ds.parquet", "v3", 5000L);

        when(datasetRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(ds)));
        when(datasetFileRepository.findFirstByDatasetIdOrderByCreatedAtDesc(20L))
                .thenReturn(Optional.of(file));

        PaginatedResponseDto<DatasetDto> result = catalogService.listDatasets(BaseQueryRequest.of(1, 20), null);

        assertNotNull(result);
        assertEquals(1, result.items().size());
        DatasetDto dto = result.items().get(0);
        assertEquals(20L, dto.id());
        assertEquals("v3", dto.versionCode());
        assertEquals(5000L, dto.rows());
    }
}

