package com.ushdrat.platform.analytics.indicator;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class IndicatorFormulaCompilerTest {

    private final IndicatorFormulaCompiler compiler = new IndicatorFormulaCompiler();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("REQ-IND-01: Mitigates D41 by enclosing element tokens in double quotes in compiled SQL")
    void testQuotesElementTokens() throws Exception {
        String formulaJson = """
            [
                {"type": "element", "value": "101"},
                {"type": "operator", "value": "+"},
                {"type": "element", "value": "102"}
            ]
            """;

        String sql = compiler.compileFormulaToSql(objectMapper.readTree(formulaJson), "elem_");

        assertNotNull(sql);
        assertTrue(sql.contains("COALESCE(\"elem_101\", 0.0)"), "Must enclose element in double quotes");
        assertTrue(sql.contains("+"));
        assertTrue(sql.contains("COALESCE(\"elem_102\", 0.0)"));
    }

    @Test
    @DisplayName("REQ-IND-01 & REQ-MRT-01: Mitigates D42 by evaluating true arithmetic and division protection")
    void testFullIndicatorExpression() throws Exception {
        String numJson = """
            [
                {"type": "element", "value": "anc_1st"},
                {"type": "operator", "value": "-"},
                {"type": "element", "value": "anc_dropout"}
            ]
            """;
        String denJson = """
            [
                {"type": "element", "value": "expected_pregnancies"}
            ]
            """;

        String expr = compiler.compileIndicatorExpression(
                objectMapper.readTree(numJson),
                objectMapper.readTree(denJson),
                100.0,
                "elem_"
        );

        assertNotNull(expr);
        assertTrue(expr.contains("ROUND(CAST("));
        assertTrue(expr.contains("NULLIF("), "Must use NULLIF to prevent division by zero");
        assertTrue(expr.contains("* 100.000000 AS NUMERIC), 2)"));
        assertTrue(expr.contains("COALESCE(\"elem_anc_1st\", 0.0)"));
        assertTrue(expr.contains("COALESCE(\"elem_anc_dropout\", 0.0)"));
        assertTrue(expr.contains("COALESCE(\"elem_expected_pregnancies\", 0.0)"));
    }
}

