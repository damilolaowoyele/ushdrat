package com.ushdrat.platform.analytics.controller;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.ushdrat.platform.analytics.ast.JooqChartAstQueryBuilder;
import com.ushdrat.platform.analytics.dto.ChartDataRequestDto;
import com.ushdrat.platform.analytics.dto.ChartDataResponseDto;
import com.ushdrat.platform.analytics.dto.UniqueValuesResponseDto;
import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.catalog.domain.DatasetEntity;
import com.ushdrat.platform.catalog.domain.DatasetFileEntity;
import com.ushdrat.platform.catalog.repository.DatasetFileRepository;
import com.ushdrat.platform.catalog.repository.DatasetRepository;
import com.ushdrat.platform.common.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.ResultSetMetaData;
import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping("/api/v1/chart-data")
public class ChartQueryController {

    private final JooqChartAstQueryBuilder astQueryBuilder;
    private final DuckDbTemplate duckDbTemplate;
    private final DatasetRepository datasetRepository;
    private final DatasetFileRepository datasetFileRepository;

    @Value("${ushdrat.vaults.path:./vaults}")
    private String vaultsBasePath;

    private final Cache<String, List<Object>> uniqueValuesCache = Caffeine.newBuilder()
            .expireAfterWrite(Duration.ofSeconds(180))
            .maximumSize(5000)
            .build();

    public ChartQueryController(
            JooqChartAstQueryBuilder astQueryBuilder,
            DuckDbTemplate duckDbTemplate,
            DatasetRepository datasetRepository,
            DatasetFileRepository datasetFileRepository) {
        this.astQueryBuilder = astQueryBuilder;
        this.duckDbTemplate = duckDbTemplate;
        this.datasetRepository = datasetRepository;
        this.datasetFileRepository = datasetFileRepository;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChartDataResponseDto> queryChartData(@RequestBody ChartDataRequestDto request) {
        Path parquetPath = resolveDatasetParquet(request.getDatasetId(), request.getVersion());

        JooqChartAstQueryBuilder.ChartQueryRequest astReq = new JooqChartAstQueryBuilder.ChartQueryRequest(
                parquetPath.toAbsolutePath().toString(),
                request.getDimensions(),
                request.getMetrics(),
                request.getFilters(),
                request.getLimit()
        );

        String compiledSql = astQueryBuilder.compileChartSql(astReq);

        ChartDataResponseDto response = duckDbTemplate.query(compiledSql, rs -> {
            ResultSetMetaData meta = rs.getMetaData();
            int colCount = meta.getColumnCount();
            List<String> columnNames = new ArrayList<>();
            for (int i = 1; i <= colCount; i++) {
                columnNames.add(meta.getColumnLabel(i));
            }

            List<Map<String, Object>> data = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> row = new LinkedHashMap<>();
                for (int i = 1; i <= colCount; i++) {
                    row.put(columnNames.get(i - 1), rs.getObject(i));
                }
                data.add(row);
            }
            return new ChartDataResponseDto(columnNames, data, compiledSql);
        });

        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UniqueValuesResponseDto> getUniqueValues(
            @RequestParam("dataset_id") Long datasetId,
            @RequestParam("unique_values") String uniqueColumn,
            @RequestParam(value = "version", required = false) String version) {

        Path parquetPath = resolveDatasetParquet(datasetId, version);
        String cacheKey = parquetPath.toAbsolutePath() + ":" + uniqueColumn;

        List<Object> values = uniqueValuesCache.get(cacheKey, k -> {
            String sanitizedCol = uniqueColumn.replace("\"", "");
            String sql = String.format(
                    "SELECT DISTINCT \"%s\" AS val FROM read_parquet('%s') WHERE \"%s\" IS NOT NULL ORDER BY \"%s\" LIMIT 1000;",
                    sanitizedCol, parquetPath.toAbsolutePath(), sanitizedCol, sanitizedCol
            );
            return duckDbTemplate.query(sql, rs -> {
                List<Object> list = new ArrayList<>();
                while (rs.next()) {
                    list.add(rs.getObject("val"));
                }
                return list;
            });
        });

        return ResponseEntity.ok(new UniqueValuesResponseDto(values));
    }

    private Path resolveDatasetParquet(Long datasetId, String version) {
        DatasetEntity dataset = datasetRepository.findById(datasetId)
                .orElseThrow(() -> new ResourceNotFoundException("Dataset not found with id: " + datasetId));

        if (version != null && !version.isBlank()) {
            Optional<DatasetFileEntity> fileOpt = datasetFileRepository.findByDatasetIdAndVersionCode(datasetId, version);
            if (fileOpt.isPresent() && fileOpt.get().getFilePath() != null) {
                return Paths.get(fileOpt.get().getFilePath());
            }
        }

        if (dataset.getFilePath() != null && !dataset.getFilePath().isBlank()) {
            return Paths.get(dataset.getFilePath());
        }

        return Paths.get(vaultsBasePath, "default", dataset.getSlug() + ".parquet");
    }
}

