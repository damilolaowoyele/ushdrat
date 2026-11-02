package com.ushdrat.platform.analytics.dto;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ChartDataResponseTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("REQ-CHT-03: Serializes exact columnar labels and data contract expected by Angular ECharts")
    void testColumnarResponseSerialization() throws Exception {
        ChartDataResponseDto.ColumnLabelDto label1 = new ChartDataResponseDto.ColumnLabelDto(
                "state",
                List.of("Bauchi", "Kano")
        );

        ChartDataResponseDto.ColumnDataDto data1 = new ChartDataResponseDto.ColumnDataDto(
                "Total Cases",
                List.of(120, 350),
                "bar"
        );

        ChartDataResponseDto response = new ChartDataResponseDto(List.of(label1), List.of(data1));

        String json = objectMapper.writeValueAsString(response);
        System.out.println("SERIALIZED JSON: " + json);

        assertNotNull(json);
        assertTrue(json.contains("\"column_name\":\"state\""));
        assertTrue(json.contains("\"column_name\":\"Total Cases\""));
        assertTrue(json.contains("\"type\":\"bar\""));
    }
}
