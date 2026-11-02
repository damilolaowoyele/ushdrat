package com.ushdrat.platform.ingestion.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.common.dto.BaseQueryRequest;
import com.ushdrat.platform.common.dto.PaginatedResponseDto;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.ingestion.domain.OrganisationMappingEntity;
import com.ushdrat.platform.ingestion.dto.OrganisationMappingDto;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import com.ushdrat.platform.ingestion.repository.OrganisationMappingRepository;
import com.ushdrat.platform.ingestion.service.FileIngestionService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/v1/organisation-mappings")
public class OrganisationMappingController {

    private final OrganisationMappingRepository repository;
    private final FileIngestionService fileIngestionService;
    private final ParquetMaterializer parquetMaterializer;
    private final ObjectMapper objectMapper;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    public OrganisationMappingController(
            OrganisationMappingRepository repository,
            FileIngestionService fileIngestionService,
            ParquetMaterializer parquetMaterializer,
            ObjectMapper objectMapper) {
        this.repository = repository;
        this.fileIngestionService = fileIngestionService;
        this.parquetMaterializer = parquetMaterializer;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaginatedResponseDto<OrganisationMappingDto>> list(BaseQueryRequest query) {
        int page = Math.max(0, query.page() - 1);
        int size = Math.max(1, query.pageSize());
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");

        Page<OrganisationMappingEntity> pageResult = repository.findAll(PageRequest.of(page, size, sort));
        List<OrganisationMappingDto> dtos = pageResult.getContent().stream().map(this::toDto).toList();

        return ResponseEntity.ok(PaginatedResponseDto.of(dtos, pageResult.getTotalElements(), query.page(), size));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrganisationMappingDto> upload(
            @RequestParam("json") String jsonStr,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "sheet_name", required = false) String sheetName,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws IOException {

        JsonNode jsonNode = objectMapper.readTree(jsonStr);
        String name = jsonNode.path("name").asText(file.getOriginalFilename());

        // Stage upload
        Path stagedFile = fileIngestionService.stageUploadedFile(file);

        // Target vault path for mapping parquet
        String safeName = name.toLowerCase().replaceAll("[^a-z0-9]+", "_");
        Path vaultDir = Paths.get(vaultsBasePath, "default").toAbsolutePath().normalize();
        Files.createDirectories(vaultDir);
        Path targetParquet = vaultDir.resolve("mapping_" + safeName + "_" + System.currentTimeMillis() + ".parquet");

        ParquetMaterializer.MaterializationResult matResult = parquetMaterializer.materializeToParquet(stagedFile, targetParquet);

        OrganisationMappingEntity entity = new OrganisationMappingEntity();
        entity.setName(name);
        entity.setFileName(targetParquet.getFileName().toString());

        String colDefs;
        if (jsonNode.hasNonNull("column_definitions") && !jsonNode.path("column_definitions").isEmpty()) {
            colDefs = jsonNode.path("column_definitions").toString();
        } else {
            colDefs = objectMapper.writeValueAsString(matResult.columns());
        }
        entity.setColumnDefinitions(colDefs);
        entity.setIsActive(true);
        if (principal != null) {
            entity.setCreatedBy(principal.getUserId());
        }

        OrganisationMappingEntity saved = repository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    private OrganisationMappingDto toDto(OrganisationMappingEntity entity) {
        OrganisationMappingDto dto = new OrganisationMappingDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setFileName(entity.getFileName());
        if (entity.getColumnDefinitions() != null && !entity.getColumnDefinitions().isBlank()) {
            try {
                dto.setColumnDefinitions(objectMapper.readTree(entity.getColumnDefinitions()));
            } catch (Exception e) {
                dto.setColumnDefinitions(entity.getColumnDefinitions());
            }
        }
        dto.setIsActive(entity.getIsActive());
        dto.setCreatedBy(entity.getCreatedBy());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}

