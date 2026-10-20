// src/chart/chartSettings.ts
import { ChartSettings } from "./chartConfig";

export const defaultChartSettings: ChartSettings = {
  series: "multiple",
  xAxis: true,
  yAxis: true,
  category: true,
  possibleChartCombinations: ["line", "bar", "area", "scatter"],
  legend: true,
  titleEnabled: true,
  colorPaletteEnabled: true,
  fontEnabled: true
};

export const tableChartSettings: ChartSettings = {
  series: "multiple",
  xAxis: true,
  yAxis: true,
  category: true,
  possibleChartCombinations: ["table"],
  legend: false,
  titleEnabled: false,
  colorPaletteEnabled: false,
  fontEnabled: true
};

export const pieChartSettings: ChartSettings = {
  series: "single",
  xAxis: false,
  yAxis: false,
  category: true,
  legend: true,
  titleEnabled: true,
  colorPaletteEnabled: true,
  fontEnabled: true
};

export const singleCategoryChartSettings: ChartSettings = {
  series: "single",
  xAxis: false,
  yAxis: false,
  category: false,
  legend: false,
  titleEnabled: false,
  colorPaletteEnabled: false,
  fontEnabled: false
};

export const heatmapChartSettings: ChartSettings = {
  series: "multiple",
  xAxis: true,
  yAxis: true,
  category: true,
  possibleChartCombinations: ["heatmap"],
  legend: true,
  titleEnabled: true,
  colorPaletteEnabled: true,
  fontEnabled: true
};

export const boxplotChartSettings: ChartSettings = {
  series: "multiple",
  xAxis: true,
  yAxis: true,
  category: true,
  possibleChartCombinations: ["boxplot", "scatter"],
  legend: true,
  titleEnabled: true,
  colorPaletteEnabled: true,
  fontEnabled: true
};