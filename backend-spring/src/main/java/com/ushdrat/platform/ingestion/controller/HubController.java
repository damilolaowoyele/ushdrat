package com.ushdrat.platform.ingestion.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ushdrat.platform.analytics.service.DuckDbQueryService;
import com.ushdrat.platform.catalog.domain.*;
import com.ushdrat.platform.catalog.dto.*;
import com.ushdrat.platform.catalog.repository.*;
import com.ushdrat.platform.catalog.service.DatasetCatalogService;
import com.ushdrat.platform.identity.domain.UserEntity;
import com.ushdrat.platform.identity.dto.UserDto;
import com.ushdrat.platform.identity.repository.UserRepository;
import com.ushdrat.platform.identity.security.ResourceAccessEvaluator;
import com.ushdrat.platform.identity.security.UshdratUserPrincipal;
import com.ushdrat.platform.identity.service.AuthService;
import com.ushdrat.platform.ingestion.connector.JdbcMetadataIntrospector;
import com.ushdrat.platform.ingestion.connector.StreamingJdbcExtractor;
import com.ushdrat.platform.ingestion.domain.DatabaseConnectionEntity;
import com.ushdrat.platform.ingestion.dto.*;
import com.ushdrat.platform.ingestion.etl.ParquetMaterializer;
import com.ushdrat.platform.ingestion.repository.DatabaseConnectionRepository;
import com.ushdrat.platform.ingestion.service.DhisSyncService;
import com.ushdrat.platform.ingestion.service.FileIngestionService;
import com.ushdrat.platform.ingestion.service.TransactionalIngestionManager;
import com.ushdrat.platform.workspace.domain.FolderCategoryEntity;
import com.ushdrat.platform.workspace.domain.FolderItemEntity;
import com.ushdrat.platform.workspace.repository.FolderCategoryRepository;
import com.ushdrat.platform.workspace.repository.FolderItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

@RestController
@RequestMapping("/hub_api")
public class HubController {

    private final FileIngestionService fileIngestionService;
    private final ParquetMaterializer parquetMaterializer;
    private final TransactionalIngestionManager ingestionManager;
    private final DatasetCatalogService datasetCatalogService;
    private final DuckDbQueryService duckDbQueryService;
    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;
    private final ColumnRepository columnRepository;
    private final TagRepository tagRepository;
    private final DatasetTagRepository datasetTagRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final FolderItemRepository folderItemRepository;
    private final FolderCategoryRepository folderCategoryRepository;
    private final ResourceAccessEvaluator accessEvaluator;
    private final ObjectMapper objectMapper;
    private final StreamingJdbcExtractor streamingJdbcExtractor;
    private final JdbcMetadataIntrospector jdbcIntrospector;
    private final DatabaseConnectionRepository dbConnectionRepository;
    private final DhisSyncService dhisSyncService;

    public HubController(
            FileIngestionService fileIngestionService,
            ParquetMaterializer parquetMaterializer,
            TransactionalIngestionManager ingestionManager,
            DatasetCatalogService datasetCatalogService,
            DuckDbQueryService duckDbQueryService,
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository,
            ColumnRepository columnRepository,
            TagRepository tagRepository,
            DatasetTagRepository datasetTagRepository,
            UserRepository userRepository,
            AuthService authService,
            FolderItemRepository folderItemRepository,
            FolderCategoryRepository folderCategoryRepository,
            ResourceAccessEvaluator accessEvaluator,
            ObjectMapper objectMapper,
            StreamingJdbcExtractor streamingJdbcExtractor,
            JdbcMetadataIntrospector jdbcIntrospector,
            DatabaseConnectionRepository dbConnectionRepository,
            DhisSyncService dhisSyncService) {
        this.fileIngestionService = fileIngestionService;
        this.parquetMaterializer = parquetMaterializer;
        this.ingestionManager = ingestionManager;
        this.datasetCatalogService = datasetCatalogService;
        this.duckDbQueryService = duckDbQueryService;
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
        this.columnRepository = columnRepository;
        this.tagRepository = tagRepository;
        this.datasetTagRepository = datasetTagRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.folderItemRepository = folderItemRepository;
        this.folderCategoryRepository = folderCategoryRepository;
        this.accessEvaluator = accessEvaluator;
        this.objectMapper = objectMapper;
        this.streamingJdbcExtractor = streamingJdbcExtractor;
        this.jdbcIntrospector = jdbcIntrospector;
        this.dbConnectionRepository = dbConnectionRepository;
        this.dhisSyncService = dhisSyncService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UploadStagingResponseDto> uploadStagingFile(@RequestParam("file") MultipartFile file) throws IOException {
        UploadStagingResponseDto response = fileIngestionService.stageUpload(file);
        return ResponseEntity.ok(response);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DatasetDto> createDataset(
            @RequestParam("json") String jsonPayload,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws IOException {

        CreateFileDatasetPayloadDto payload = objectMapper.readValue(jsonPayload, CreateFileDatasetPayloadDto.class);
        Long currentUserId = (principal != null) ? principal.userId() : 1L;

        String slug = datasetCatalogService.generateUniqueSlug(payload.name());
        String parquetFileName = slug + ".parquet";
        Path finalVaultPath = fileIngestionService.getVaultsDir().resolve(parquetFileName);

        // Resolve scratch parquet path
        Path scratchParquetPath;
        long totalRows = payload.rows() != null ? payload.rows() : 0L;
        List<DatasetColumnDto> columns = payload.columns();

        if (file != null && !file.isEmpty()) {
            Path tempUpload = Files.createTempFile("ushdrat_upload_", "_" + file.getOriginalFilename());
            file.transferTo(tempUpload);
            scratchParquetPath = Files.createTempFile("ushdrat_scratch_", ".parquet");
            ParquetMaterializer.MaterializationResult matResult = parquetMaterializer.materialize(tempUpload, scratchParquetPath);
            totalRows = matResult.rowCount();
            if (columns == null || columns.isEmpty()) {
                columns = matResult.columns();
            }
            Files.deleteIfExists(tempUpload);
        } else {
            String stagedName = payload.fileName();
            Path preStagedParquet = fileIngestionService.getUploadsDir().resolve(stagedName + ".parquet");
            if (Files.exists(preStagedParquet)) {
                scratchParquetPath = preStagedParquet;
            } else {
                Path rawUploaded = fileIngestionService.getUploadsDir().resolve(stagedName);
                scratchParquetPath = Files.createTempFile("ushdrat_scratch_", ".parquet");
                ParquetMaterializer.MaterializationResult matResult = parquetMaterializer.materialize(rawUploaded, scratchParquetPath);
                totalRows = matResult.rowCount();
                if (columns == null || columns.isEmpty()) {
                    columns = matResult.columns();
                }
            }
        }

        DatasetEntity dataset = new DatasetEntity(payload.name(), payload.description(), payload.categoryId(), currentUserId, slug);
        dataset.setIsPublic(payload.resolvedIsPublic());
        dataset.setUid(UUID.randomUUID().toString());
        dataset.setFilePath(parquetFileName);
        dataset.setRows(totalRows);
        if (columns != null && !columns.isEmpty()) {
            dataset.setColumns(objectMapper.writeValueAsString(columns));
        }

        String versionCode = (payload.versionCode() != null && !payload.versionCode().isBlank())
                ? payload.versionCode()
                : "v1";
        dataset.setVersionCode(versionCode);

        DatasetFileEntity datasetFile = new DatasetFileEntity(null, parquetFileName, versionCode, totalRows);

        DatasetEntity savedDataset = ingestionManager.publishDataset(
                dataset,
                datasetFile,
                columns,
                scratchParquetPath,
                finalVaultPath
        );

        Long targetFolderId = payload.folderId();
        if (targetFolderId == null && currentUserId != null) {
            targetFolderId = folderCategoryRepository.findByUserIdAndName(currentUserId, "Default")
                    .map(FolderCategoryEntity::getId)
                    .orElseGet(() -> folderCategoryRepository.save(new FolderCategoryEntity("Default", currentUserId)).getId());
        }
        if (targetFolderId != null) {
            folderItemRepository.save(new FolderItemEntity(targetFolderId, currentUserId, savedDataset.getId(), "dataset"));
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(datasetCatalogService.toDatasetDto(savedDataset));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<DatasetDetailResponseDto> getDatasetDetail(
            @PathVariable String slug,
            @RequestParam(required = false) String version,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        // Tags
        List<String> tags = datasetTagRepository.findByDatasetId(dataset.getId()).stream()
                .map(dt -> tagRepository.findById(dt.getTagId()).map(TagEntity::getName).orElse(null))
                .filter(Objects::nonNull)
                .toList();

        // Versions
        List<DatasetFileEntity> fileEntities = datasetFileRepository.findByDatasetIdOrderByCreatedAtDesc(dataset.getId());
        List<DatasetFileVersionDto> versionDtos = fileEntities.stream()
                .map(f -> new DatasetFileVersionDto(
                        f.getId(), f.getDatasetId(), f.getFilePath(), f.getVersionCode(), f.getRows(),
                        f.getCreatedAt() != null ? f.getCreatedAt().toString() : null
                ))
                .toList();

        // Selected Version File
        DatasetFileEntity selectedFile = null;
        if (version != null && !version.isBlank()) {
            selectedFile = datasetFileRepository.findByDatasetIdAndVersionCode(dataset.getId(), version).orElse(null);
        }
        if (selectedFile == null && !fileEntities.isEmpty()) {
            selectedFile = fileEntities.get(0);
        }

        // Columns
        List<DatasetColumnDto> columns = Collections.emptyList();
        if (selectedFile != null) {
            columns = columnRepository.findByDatasetFileId(selectedFile.getId()).stream()
                    .map(c -> new DatasetColumnDto(
                            c.getId(), c.getName(), c.getDataType(), null, c.getDatasetFileId(),
                            c.getCreatedAt() != null ? c.getCreatedAt().toString() : null,
                            c.getUpdatedAt() != null ? c.getUpdatedAt().toString() : null,
                            false, c.getExpression(), c.getDataType()
                    ))
                    .toList();
        }

        // Preview from DuckDB
        List<Map<String, Object>> preview = Collections.emptyList();
        if (selectedFile != null && selectedFile.getFilePath() != null) {
            Path vaultPath = fileIngestionService.getVaultsDir().resolve(selectedFile.getFilePath());
            preview = duckDbQueryService.preview(vaultPath.toString(), 10);
        }

        // User
        UserDto userDto = null;
        Long ownerId = dataset.getUserId() != null ? dataset.getUserId() : dataset.getCreatedBy();
        if (ownerId != null) {
            userDto = userRepository.findById(ownerId).map(authService::toUserDto).orElse(null);
        }

        DatasetDto baseDto = datasetCatalogService.toDatasetDto(dataset);

        DatasetDetailResponseDto response = new DatasetDetailResponseDto(
                baseDto.id(),
                baseDto.name(),
                baseDto.description(),
                baseDto.isPublic(),
                baseDto.createdAt(),
                baseDto.updatedAt(),
                baseDto.userId(),
                baseDto.categoryId(),
                baseDto.category(),
                baseDto.source(),
                baseDto.slug(),
                baseDto.uid(),
                baseDto.connectionId(),
                baseDto.tableName(),
                baseDto.dataSourceTypeId(),
                baseDto.dataSourceType(),
                baseDto.extras(),
                tags,
                preview,
                selectedFile != null ? selectedFile.getVersionCode() : null,
                selectedFile != null ? selectedFile.getId() : 0L,
                versionDtos,
                columns,
                userDto
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}/schema")
    public ResponseEntity<List<Map<String, Object>>> getSchema(
            @PathVariable String slug,
            @RequestParam(required = false) String version,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        Path parquetPath = resolveParquetPath(dataset, version);
        return ResponseEntity.ok(duckDbQueryService.getSchema(parquetPath.toString()));
    }

    @GetMapping("/{slug}/summary")
    public ResponseEntity<List<Map<String, Object>>> getSummary(
            @PathVariable String slug,
            @RequestParam(required = false) String version,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        Path parquetPath = resolveParquetPath(dataset, version);
        return ResponseEntity.ok(duckDbQueryService.getSummary(parquetPath.toString()));
    }

    @PostMapping("/{slug}/data")
    public ResponseEntity<DataPageResponseDto> queryData(
            @PathVariable String slug,
            @RequestParam(required = false) String version,
            @RequestBody DataPageRequestDto request,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        String effectiveVersion = (version != null && !version.isBlank()) ? version : request.version();
        Path parquetPath = resolveParquetPath(dataset, effectiveVersion);
        DataPageResponseDto response = duckDbQueryService.queryData(
                parquetPath.toString(),
                request.resolvedPage(),
                request.resolvedPageSize(),
                request.resolvedShuffle(),
                request.filters(),
                dataset.getRows(),
                request.resolvedSortColumn(),
                request.resolvedSortDirection()
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}/data")
    public ResponseEntity<DataPageResponseDto> queryDataGet(
            @PathVariable String slug,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(name = "page_size", defaultValue = "20") int pageSize,
            @RequestParam(defaultValue = "false") boolean shuffle,
            @RequestParam(required = false) String version,
            @RequestParam(required = false) String sort,
            @RequestParam(name = "sort_order", defaultValue = "ASC") String sortOrder,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        Path parquetPath = resolveParquetPath(dataset, version);
        DataPageResponseDto response = duckDbQueryService.queryData(
                parquetPath.toString(),
                page,
                pageSize,
                shuffle,
                Collections.emptyList(),
                dataset.getRows(),
                sort,
                sortOrder
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}/versions")
    public ResponseEntity<List<DatasetFileVersionDto>> getVersions(
            @PathVariable String slug,
            @AuthenticationPrincipal UshdratUserPrincipal principal) {

        DatasetEntity dataset = datasetCatalogService.getEntityBySlug(slug);
        validateAccess(dataset, principal);

        List<DatasetFileEntity> fileEntities = datasetFileRepository.findByDatasetIdOrderByCreatedAtDesc(dataset.getId());
        List<DatasetFileVersionDto> versionDtos = fileEntities.stream()
                .map(f -> new DatasetFileVersionDto(
                        f.getId(), f.getDatasetId(), f.getFilePath(), f.getVersionCode(), f.getRows(),
                        f.getCreatedAt() != null ? f.getCreatedAt().toString() : null
                ))
                .toList();

        return ResponseEntity.ok(versionDtos);
    }

    @PostMapping("/post_db")
    public ResponseEntity<DatasetDto> createFromDb(
            @RequestParam("json") String jsonPayload,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {

        JsonNode jsonNode = objectMapper.readTree(jsonPayload);
        long connectionId = jsonNode.path("connection_id").asLong();
        String tableName = jsonNode.path("table_name").asText();
        String datasetName = jsonNode.path("name").asText(jsonNode.path("dataset_name").asText(tableName));

        DatabaseConnectionEntity connEntity = dbConnectionRepository.findById(connectionId)
                .orElseThrow(() -> new IllegalArgumentException("Connection not found with id: " + connectionId));

        String jdbcUrl = jdbcIntrospector.buildJdbcUrl(
                connEntity.getDbType(),
                connEntity.getHost(),
                connEntity.getPort(),
                connEntity.getDatabase(),
                connEntity.getUsername(),
                connEntity.getPassword()
        );

        String slug = datasetCatalogService.generateUniqueSlug(datasetName);
        Path targetParquet = fileIngestionService.getVaultsDir().resolve(slug + ".parquet");

        long rows = streamingJdbcExtractor.extractTableToParquet(jdbcUrl, connEntity.getDbType(), tableName, targetParquet);

        DatasetEntity dataset = new DatasetEntity();
        dataset.setName(datasetName);
        dataset.setSlug(slug);
        dataset.setDescription("Ingested from database table: " + tableName);
        dataset.setTableName(tableName);
        dataset.setConnectionId(connectionId);
        dataset.setDataSourceTypeId(34L); // Database
        dataset.setCreatedBy(principal != null ? principal.getUserId() : null);
        dataset.setUserId(principal != null ? principal.getUserId() : null);
        dataset.setIsPublic(false);
        dataset.setVersionCode("v1");
        dataset.setRows(rows);
        dataset.setFilePath(targetParquet.toString());
        DatasetEntity savedDataset = datasetRepository.save(dataset);

        DatasetFileEntity fileEntity = new DatasetFileEntity();
        fileEntity.setDatasetId(savedDataset.getId());
        fileEntity.setFilePath(targetParquet.toString());
        fileEntity.setVersionCode("v1");
        fileEntity.setRows(rows);
        datasetFileRepository.save(fileEntity);

        DatasetDto dto = datasetCatalogService.toDatasetDto(savedDataset);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @PostMapping("/post_dhis")
    public ResponseEntity<DatasetDto> createFromDhis(
            @RequestParam("json") String jsonPayload,
            @AuthenticationPrincipal UshdratUserPrincipal principal) throws Exception {

        JsonNode jsonNode = objectMapper.readTree(jsonPayload);
        Long currentUserId = principal != null ? principal.getUserId() : null;
        Long orgUnitId = principal != null ? principal.getOrgUnitId() : null;

        DatasetDto dto = dhisSyncService.createDatasetFromDhis(jsonNode, currentUserId, orgUnitId);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    private void validateAccess(DatasetEntity dataset, UshdratUserPrincipal principal) {
        boolean isAdmin = principal != null && principal.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));
        boolean hasAccess = isAdmin || Boolean.TRUE.equals(dataset.getIsPublic())
                || (principal != null && principal.userId().equals(dataset.getUserId()))
                || (principal != null && accessEvaluator.canAccess(dataset.getId(), "dataset", "READ"));

        if (!hasAccess) {
            throw new AccessDeniedException("Access denied to dataset " + dataset.getSlug());
        }
    }

    private Path resolveParquetPath(DatasetEntity dataset, String version) {
        String filename = dataset.getFilePath();
        if (version != null && !version.isBlank()) {
            Optional<DatasetFileEntity> vFile = datasetFileRepository.findByDatasetIdAndVersionCode(dataset.getId(), version);
            if (vFile.isPresent() && vFile.get().getFilePath() != null) {
                filename = vFile.get().getFilePath();
            }
        }
        if (filename == null || filename.isBlank()) {
            filename = dataset.getSlug() + ".parquet";
        }
        return fileIngestionService.getVaultsDir().resolve(filename);
    }
}

