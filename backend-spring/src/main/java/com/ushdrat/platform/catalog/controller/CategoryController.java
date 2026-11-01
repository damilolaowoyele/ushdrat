package com.ushdrat.platform.catalog.controller;

import com.ushdrat.platform.catalog.domain.CategoryEntity;
import com.ushdrat.platform.catalog.dto.CategoryDto;
import com.ushdrat.platform.catalog.repository.CategoryRepository;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<CategoryDto>> list(BaseQueryRequest query) {
        Page<CategoryEntity> page = categoryRepository.findAll(query.pageable());
        List<CategoryDto> dtos = page.getContent().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getDescription()))
                .toList();
        return ResponseEntity.ok(new PaginatedResponseDto<>(page.getTotalElements(), page.getNumber() + 1, dtos));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoryDto> getById(@PathVariable Long id) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        return ResponseEntity.ok(new CategoryDto(entity.getId(), entity.getName(), entity.getDescription()));
    }
}

