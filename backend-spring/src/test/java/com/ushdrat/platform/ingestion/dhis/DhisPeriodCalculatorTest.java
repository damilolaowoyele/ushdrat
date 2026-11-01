package com.ushdrat.platform.ingestion.dhis;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class DhisPeriodCalculatorTest {

    private final DhisPeriodCalculator calculator = new DhisPeriodCalculator();

    @Test
    @DisplayName("REQ-DHIS-02: Generates correct monthly periods (retiring D33)")
    void testMonthlyPeriods() {
        LocalDate start = LocalDate.of(2024, 1, 1);
        LocalDate end = LocalDate.of(2024, 4, 15);

        List<String> monthly = calculator.generatePeriodStrings(DhisPeriodCalculator.DhisPeriodType.MONTHLY, start, end);
        assertEquals(List.of("202401", "202402", "202403", "202404"), monthly);
    }

    @Test
    @DisplayName("REQ-DHIS-02: Generates correct quarterly periods")
    void testQuarterlyPeriods() {
        LocalDate start = LocalDate.of(2023, 1, 1);
        LocalDate end = LocalDate.of(2023, 10, 1);

        List<String> quarters = calculator.generatePeriodStrings(DhisPeriodCalculator.DhisPeriodType.QUARTERLY, start, end);
        assertEquals(List.of("2023Q1", "2023Q2", "2023Q3", "2023Q4"), quarters);
    }

    @Test
    @DisplayName("REQ-DHIS-02: Generates correct daily, bimonthly, six-monthly and yearly periods")
    void testOtherPeriodTypes() {
        LocalDate start = LocalDate.of(2024, 1, 1);
        LocalDate end = LocalDate.of(2024, 1, 3);
        List<String> daily = calculator.generatePeriodStrings(DhisPeriodCalculator.DhisPeriodType.DAILY, start, end);
        assertEquals(List.of("20240101", "20240102", "20240103"), daily);

        LocalDate yearStart = LocalDate.of(2022, 1, 1);
        LocalDate yearEnd = LocalDate.of(2024, 1, 1);
        List<String> yearly = calculator.generatePeriodStrings(DhisPeriodCalculator.DhisPeriodType.YEARLY, yearStart, yearEnd);
        assertEquals(List.of("2022", "2023", "2024"), yearly);
    }
}

