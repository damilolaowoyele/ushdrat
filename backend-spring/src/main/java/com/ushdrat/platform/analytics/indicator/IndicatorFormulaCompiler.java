package com.ushdrat.platform.analytics.indicator;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class IndicatorFormulaCompiler {

    private static final Set<String> ALLOWED_OPERATORS = Set.of("+", "-", "*", "/", "(", ")");

    /**
     * Compiles an indicator JSON definition into a safe arithmetic SQL snippet.
     * Encloses element labels in double-quotes (") in the generated SQL (retiring D41).
     */
    public String compileFormulaToSql(JsonNode formulaNode, String columnPrefix) {
        if (formulaNode == null || formulaNode.isNull()) {
            return "0.0";
        }

        if (formulaNode.isNumber()) {
            return String.valueOf(formulaNode.asDouble());
        }

        if (formulaNode.isTextual()) {
            String text = formulaNode.asText().trim();
            try {
                return String.valueOf(Double.parseDouble(text));
            } catch (NumberFormatException e) {
                String cleanVal = text.replaceAll("[^a-zA-Z0-9_]", "_");
                String col = (columnPrefix != null && !cleanVal.startsWith(columnPrefix)) ? columnPrefix + cleanVal : cleanVal;
                return "COALESCE(\"" + col + "\", 0.0)";
            }
        }

        if (!formulaNode.isArray() || formulaNode.isEmpty()) {
            return "0.0";
        }

        StringBuilder sql = new StringBuilder("(");
        for (JsonNode token : formulaNode) {
            if (token.isTextual()) {
                String val = token.asText().trim();
                if (ALLOWED_OPERATORS.contains(val)) {
                    sql.append(" ").append(val).append(" ");
                } else {
                    try {
                        double num = Double.parseDouble(val);
                        sql.append(" ").append(num).append(" ");
                    } catch (NumberFormatException e) {
                        String cleanVal = val.replaceAll("[^a-zA-Z0-9_]", "_");
                        String col = (columnPrefix != null && !cleanVal.startsWith(columnPrefix)) ? columnPrefix + cleanVal : cleanVal;
                        sql.append(" COALESCE(\"").append(col).append("\", 0.0) ");
                    }
                }
                continue;
            }

            String type = token.path("type").asText("element");
            String value = token.path("value").asText("");

            switch (type.toLowerCase()) {
                case "element" -> {
                    String cleanVal = value.replaceAll("[^a-zA-Z0-9_]", "_");
                    String columnName = (columnPrefix != null && !cleanVal.startsWith(columnPrefix)) ? columnPrefix + cleanVal : cleanVal;
                    sql.append(" COALESCE(\"").append(columnName).append("\", 0.0) ");
                }
                case "operator" -> {
                    if (ALLOWED_OPERATORS.contains(value)) {
                        sql.append(" ").append(value).append(" ");
                    } else {
                        throw new IllegalArgumentException("Illegal operator in indicator formula: " + value);
                    }
                }
                case "constant", "number" -> {
                    try {
                        double numVal = Double.parseDouble(value);
                        sql.append(" ").append(numVal).append(" ");
                    } catch (NumberFormatException e) {
                        sql.append(" 0.0 ");
                    }
                }
                default -> {
                    String cleanVal = value.replaceAll("[^a-zA-Z0-9_]", "_");
                    String col = (columnPrefix != null && !cleanVal.startsWith(columnPrefix)) ? columnPrefix + cleanVal : cleanVal;
                    sql.append(" COALESCE(\"").append(col).append("\", 0.0) ");
                }
            }
        }
        sql.append(")");
        return sql.toString();
    }

    /**
     * Compiles a full Indicator into a derived column expression:
     * (Numerator Formula) / NULLIF((Denominator Formula), 0.0) * (Multiplier)
     */
    public String compileIndicatorExpression(
            JsonNode numeratorJson,
            JsonNode denominatorJson,
            Double multiplier,
            String columnPrefix) {

        String numSql = compileFormulaToSql(numeratorJson, columnPrefix);
        String denSql = compileFormulaToSql(denominatorJson, columnPrefix);
        double mult = (multiplier != null && multiplier > 0) ? multiplier : 100.0;

        return String.format(
                "ROUND(CAST(( %s ) / NULLIF(( %s ), 0.0) * %f AS NUMERIC), 2)",
                numSql, denSql, mult
        );
    }
}

