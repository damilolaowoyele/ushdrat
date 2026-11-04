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

        List<String> dims = request.getDimensions() != null ? request.getDimensions() : Collections.emptyList();
        List<JooqChartAstQueryBuilder.MetricDefinition> metrics = request.getMetrics() != null ? request.getMetrics() : Collections.emptyList();

        JooqChartAstQueryBuilder.ChartQueryRequest astReq = new JooqChartAstQueryBuilder.ChartQueryRequest(
                parquetPath.toAbsolutePath().toString(),
                dims,
                metrics,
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

            Map<String, List<Object>> colValuesMap = new LinkedHashMap<>();
            for (String c : columnNames) {
                colValuesMap.put(c, new ArrayList<>());
            }

            while (rs.next()) {
                for (int i = 1; i <= colCount; i++) {
                    colValuesMap.get(columnNames.get(i - 1)).add(rs.getObject(i));
                }
            }

            List<ChartDataResponseDto.ColumnLabelDto> labelList = new ArrayList<>();
            Set<String> dimSet = new LinkedHashSet<>(dims);
            for (String dim : dims) {
                if (colValuesMap.containsKey(dim)) {
                    labelList.add(new ChartDataResponseDto.ColumnLabelDto(dim, colValuesMap.get(dim)));
                }
            }

            List<ChartDataResponseDto.ColumnDataDto> dataList = new ArrayList<>();
            List<String> metricCols = columnNames.stream().filter(c -> !dimSet.contains(c)).toList();

            for (int i = 0; i < metricCols.size(); i++) {
                String col = metricCols.get(i);
                String chartType = "bar";
                if (i < metrics.size()) {
                    String mType = metrics.get(i).chartType();
                    if (mType != null && !mType.isBlank()) {
                        chartType = mType;
                    }
                }
                dataList.add(new ChartDataResponseDto.ColumnDataDto(col, colValuesMap.get(col), chartType));
            }

            return new ChartDataResponseDto(labelList, dataList, columnNames, compiledSql);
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
                Path p = Paths.get(fileOpt.get().getFilePath());
                if (java.nio.file.Files.exists(p)) return p;
                Path vaultP = Paths.get(vaultsBasePath, "default", p.getFileName().toString());
                if (java.nio.file.Files.exists(vaultP)) return vaultP;
                return p;
            }
        }

        if (dataset.getFilePath() != null && !dataset.getFilePath().isBlank()) {
            Path p = Paths.get(dataset.getFilePath());
            if (java.nio.file.Files.exists(p)) return p;
            Path vaultP = Paths.get(vaultsBasePath, "default", p.getFileName().toString());
            if (java.nio.file.Files.exists(vaultP)) return vaultP;
        }

        return Paths.get(vaultsBasePath, "default", dataset.getSlug() + ".parquet");
    }
}

