package com.ushdrat.platform.ingestion.etl;

import com.ushdrat.platform.analytics.duckdb.DuckDbTemplate;
import com.ushdrat.platform.catalog.dto.DatasetColumnDto;
import de.siegmar.fastcsv.writer.CsvWriter;
import org.dhatim.fastexcel.reader.ReadableWorkbook;
import org.dhatim.fastexcel.reader.Row;
import org.dhatim.fastexcel.reader.Sheet;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;

@Component
public class ParquetMaterializer {

    private static final Logger log = LoggerFactory.getLogger(ParquetMaterializer.class);

    private final DuckDbTemplate duckDbTemplate;

    public ParquetMaterializer(DuckDbTemplate duckDbTemplate) {
        this.duckDbTemplate = duckDbTemplate;
    }

    public MaterializationResult materializeToParquet(Path sourceFile, Path destinationParquetPath) throws IOException {
        return materialize(sourceFile, destinationParquetPath);
    }

    public MaterializationResult materialize(Path sourceFile, Path destinationParquetPath) throws IOException {
        String fileName = sourceFile.getFileName().toString().toLowerCase();
        Files.createDirectories(destinationParquetPath.getParent());

        if (fileName.endsWith(".parquet")) {
            Files.copy(sourceFile, destinationParquetPath, StandardCopyOption.REPLACE_EXISTING);
        } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
            Path tempCsv = Files.createTempFile("ushdrat_excel_", ".csv");
            try {
                convertExcelToCsv(sourceFile, tempCsv);
                convertCsvToParquet(tempCsv, destinationParquetPath);
            } finally {
                Files.deleteIfExists(tempCsv);
            }
        } else {
            // Delimited formats (.csv, .tsv, .txt)
            convertCsvToParquet(sourceFile, destinationParquetPath);
        }

        long rowCount = getExactRowCount(destinationParquetPath);
        List<DatasetColumnDto> columns = extractColumns(destinationParquetPath);

        return new MaterializationResult(destinationParquetPath, rowCount, columns);
    }

    private void convertCsvToParquet(Path csvPath, Path parquetPath) {
        String escapedCsv = csvPath.toAbsolutePath().toString().replace("'", "''");
        String escapedParquet = parquetPath.toAbsolutePath().toString().replace("'", "''");

        String sql = String.format("""
            COPY (
                SELECT * FROM read_csv_auto(
                    '%s',
                    sample_size = 2000,
                    header = true,
                    all_varchar = false,
                    null_padding = true,
                    ignore_errors = true
                )
            ) TO '%s' (FORMAT PARQUET, COMPRESSION ZSTD);
            """, escapedCsv, escapedParquet);

        duckDbTemplate.execute(sql);
    }

    private void convertExcelToCsv(Path excelPath, Path csvPath) throws IOException {
        try (InputStream is = Files.newInputStream(excelPath);
             ReadableWorkbook workbook = new ReadableWorkbook(is);
             BufferedWriter writer = Files.newBufferedWriter(csvPath);
             CsvWriter csvWriter = CsvWriter.builder().build(writer)) {

            Sheet sheet = workbook.getFirstSheet();
            try (Stream<Row> rows = sheet.openStream()) {
                rows.forEach(row -> {
                    int cellCount = row.getCellCount();
                    List<String> values = new ArrayList<>(cellCount);
                    for (int i = 0; i < cellCount; i++) {
                        String text = row.getCellText(i);
                        values.add(text != null ? text : "");
                    }
                    csvWriter.writeRecord(values);
                });
            }
        }
    }

    public long getExactRowCount(Path parquetPath) {
        String escapedPath = parquetPath.toAbsolutePath().toString().replace("'", "''");
        String sql = String.format("SELECT COALESCE(SUM(num_rows), 0)::BIGINT AS total_rows FROM parquet_file_metadata('%s');", escapedPath);

        List<Map<String, Object>> result = duckDbTemplate.queryForList(sql);
        if (!result.isEmpty() && result.get(0).get("total_rows") instanceof Number num) {
            return num.longValue();
        }
        return 0L;
    }

    public List<DatasetColumnDto> extractColumns(Path parquetPath) {
        String escapedPath = parquetPath.toAbsolutePath().toString().replace("'", "''");
        String sql = String.format("DESCRIBE SELECT * FROM read_parquet('%s');", escapedPath);

        List<Map<String, Object>> rows = duckDbTemplate.queryForList(sql);
        List<DatasetColumnDto> columns = new ArrayList<>();

        for (Map<String, Object> r : rows) {
            String name = Objects.toString(r.get("column_name"), "");
            String type = Objects.toString(r.get("column_type"), "VARCHAR");
            columns.add(new DatasetColumnDto(name, type, ""));
        }
        return columns;
    }

    public record MaterializationResult(
            Path parquetPath,
            long rowCount,
            List<DatasetColumnDto> columns
    ) {}
}
