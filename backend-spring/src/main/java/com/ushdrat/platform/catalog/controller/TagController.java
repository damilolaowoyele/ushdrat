package com.ushdrat.platform.catalog.controller;

import com.ushdrat.platform.catalog.domain.TagEntity;
import com.ushdrat.platform.catalog.dto.TagDto;
import com.ushdrat.platform.catalog.repository.TagRepository;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tags")
public class TagController {

    private final TagRepository tagRepository;

    public TagController(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    @GetMapping
    public ResponseEntity<PaginatedResponseDto<TagDto>> list(BaseQueryRequest query) {
        Page<TagEntity> page = tagRepository.findAll(query.pageable());
        List<TagDto> dtos = page.getContent().stream()
                .map(t -> new TagDto(t.getId(), t.getName()))
                .toList();
        return ResponseEntity.ok(new PaginatedResponseDto<>(page.getTotalElements(), page.getNumber() + 1, dtos));
    }

    @PostMapping
    public ResponseEntity<TagDto> create(@RequestBody TagDto dto) {
        TagEntity entity = tagRepository.findByName(dto.name())
                .orElseGet(() -> tagRepository.save(new TagEntity(dto.name())));
        return ResponseEntity.status(HttpStatus.CREATED).body(new TagDto(entity.getId(), entity.getName()));
    }
}

