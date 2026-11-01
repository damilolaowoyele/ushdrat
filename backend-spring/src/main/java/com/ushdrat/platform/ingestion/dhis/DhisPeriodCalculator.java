package com.ushdrat.platform.ingestion.dhis;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.temporal.IsoFields;
import java.util.ArrayList;
import java.util.List;

@Component
public class DhisPeriodCalculator {

    public enum DhisPeriodType {
        DAILY(1), WEEKLY(2), MONTHLY(3), QUARTERLY(4), YEARLY(5), SIX_MONTHLY(6), BIMONTHLY(7);

        private final int id;

        DhisPeriodType(int id) {
            this.id = id;
        }

        public int getId() {
            return id;
        }

        public static DhisPeriodType fromId(int id) {
            for (DhisPeriodType type : values()) {
                if (type.id == id) return type;
            }
            throw new IllegalArgumentException("Unknown DHIS2 period type ID: " + id);
        }

        public static DhisPeriodType fromName(String name) {
            if (name == null) return MONTHLY;
            for (DhisPeriodType type : values()) {
                if (type.name().equalsIgnoreCase(name)) return type;
            }
            return MONTHLY;
        }
    }

    public List<String> generatePeriodStrings(DhisPeriodType periodType, LocalDate startDate, LocalDate endDate) {
        List<String> periods = new ArrayList<>();
        if (startDate == null || endDate == null || startDate.isAfter(endDate)) {
            return periods;
        }

        LocalDate curr = startDate;
        while (!curr.isAfter(endDate)) {
            switch (periodType) {
                case DAILY -> {
                    periods.add(curr.toString().replace("-", ""));
                    curr = curr.plusDays(1);
                }
                case WEEKLY -> {
                    int week = curr.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
                    periods.add(String.format("%dW%d", curr.getYear(), week));
                    curr = curr.plusWeeks(1);
                }
                case MONTHLY -> {
                    periods.add(String.format("%d%02d", curr.getYear(), curr.getMonthValue()));
                    curr = curr.plusMonths(1);
                }
                case BIMONTHLY -> {
                    int bimonth = (curr.getMonthValue() + 1) / 2;
                    periods.add(String.format("%d%02dB", curr.getYear(), bimonth));
                    curr = curr.plusMonths(2);
                }
                case QUARTERLY -> {
                    int q = curr.get(IsoFields.QUARTER_OF_YEAR);
                    periods.add(String.format("%dQ%d", curr.getYear(), q));
                    curr = curr.plusMonths(3);
                }
                case SIX_MONTHLY -> {
                    int s = curr.getMonthValue() <= 6 ? 1 : 2;
                    periods.add(String.format("%dS%d", curr.getYear(), s));
                    curr = curr.plusMonths(6);
                }
                case YEARLY -> {
                    periods.add(String.valueOf(curr.getYear()));
                    curr = curr.plusYears(1);
                }
            }
        }
        return periods;
    }
}

