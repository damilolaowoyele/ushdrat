package com.ushdrat.platform.workspace.service;

import com.ushdrat.platform.workspace.domain.FolderCategoryEntity;
import com.ushdrat.platform.workspace.domain.FolderItemEntity;
import com.ushdrat.platform.workspace.dto.FolderTreeResponseDto;
import com.ushdrat.platform.workspace.repository.FolderCategoryRepository;
import com.ushdrat.platform.workspace.repository.FolderItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

class FolderServiceTest {

    private FolderCategoryRepository folderCategoryRepository;
    private FolderItemRepository folderItemRepository;
    private JdbcTemplate jdbcTemplate;
    private FolderService folderService;

    @BeforeEach
    void setUp() {
        folderCategoryRepository = Mockito.mock(FolderCategoryRepository.class);
        folderItemRepository = Mockito.mock(FolderItemRepository.class);
        jdbcTemplate = Mockito.mock(JdbcTemplate.class);
        folderService = new FolderService(folderCategoryRepository, folderItemRepository, jdbcTemplate);
    }

    @Test
    @DisplayName("getFolderTree creates default category if user has none and returns tree with virtual Public category")
    void getFolderTreeWithDefaultAndPublic() {
        Long userId = 1L;

        // User has one custom folder
        FolderCategoryEntity cat = new FolderCategoryEntity("Surveillance", userId);
        cat.setId(10L);
        when(folderCategoryRepository.findByUserId(userId)).thenReturn(List.of(cat));

        // Category 10 has one dataset item
        FolderItemEntity item = new FolderItemEntity(10L, userId, 55L, "dataset");
        item.setId(100L);
        when(folderItemRepository.findByFolderId(10L)).thenReturn(List.of(item));

        // Database lookup for dataset name
        when(jdbcTemplate.query(eq("SELECT name FROM dataset WHERE id = ?"), any(RowMapper.class), eq(55L)))
                .thenReturn(List.of("Malaria Weekly Report"));

        // Public datasets
        when(jdbcTemplate.queryForList(eq("SELECT id, name FROM dataset WHERE is_public = true LIMIT 50")))
                .thenReturn(List.of(Map.of("id", 1L, "name", "DHIS2 Annual National Survey")));

        FolderTreeResponseDto tree = folderService.getFolderTree(userId);

        assertNotNull(tree);
        assertEquals(2, tree.items().size()); // 1 user category + 1 public category

        // Check user category node
        var userNode = tree.items().get(0);
        assertEquals("c-10", userNode.key());
        assertEquals("Surveillance", userNode.title());
        assertEquals(1, userNode.level());
        assertNotNull(userNode.children());
        assertEquals(1, userNode.children().size());
        assertEquals("Malaria Weekly Report", userNode.children().get(0).title());
        assertEquals(55L, userNode.children().get(0).itemId());
        assertEquals(2, userNode.children().get(0).level());

        // Check virtual public node
        var publicNode = tree.items().get(1);
        assertEquals("public-datasets", publicNode.key());
        assertEquals("Public", publicNode.title());
        assertEquals(1, publicNode.level());
        assertNotNull(publicNode.children());
        assertEquals(1, publicNode.children().size());
        assertEquals("DHIS2 Annual National Survey", publicNode.children().get(0).title());
    }
}

