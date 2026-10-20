import React from "react";
import { formatNumber } from "./chartFunctions";

export type EChartType =
  | 'bar'
  | 'line'
  | 'area'
  | 'pie'
  | 'scatter'
  | 'effectScatter'
  | 'radar'
  | 'candlestick'
  | 'boxplot'
  | 'heatmap'
  | 'treemap'
  | 'sunburst'
  | 'funnel'
  | 'sankey'
  | 'tree'
  | 'map'
  | 'lines'
  | 'graph'
  | 'parallel'
  | 'themeRiver'
  | 'gauge'
  | 'pictorialBar'
  | 'custom'
  | 'big_number'
  | 'table'
  | 'donut';

export const enabledChartTypes: Record<EChartType, boolean> = {
  bar: true,
  line: true,
  area: true,
  pie: true,
  scatter: true,
  effectScatter: false,
  radar: false,
  candlestick: false,
  boxplot: true,
  heatmap: true,
  treemap: false,
  sunburst: false,
  funnel: true,
  sankey: false,
  tree: false,
  map: false,
  lines: false,
  graph: false,
  parallel: false,
  themeRiver: false,
  gauge: true,
  pictorialBar: false,
  custom: false,
  big_number: true,
  table: true,
  donut: true, // Treat 'donut' as a valid type
};


// this interface defines the behavior of of chart types
/**
 * Defines the configuration and behavior for different chart types.
 * 
 * @property series - Specifies whether the chart supports a 'single' or 'multiple' data series.
 * @property xAxis - Indicates if the chart type uses an x-axis.
 * @property yAxis - Indicates if the chart type uses a y-axis.
 * @property category - Specifies whether the chart type supports categorical data.
 * @property possibleChartCombinations - Optional list of chart types that can be combined with this chart type.
 */
export interface ChartSettings {
    series: 'single' | 'multiple';
    xAxis: true | false;
    yAxis: true | false;
    category: true | false;
    possibleChartCombinations?: EChartType[] | undefined;
    legend: true | false;
    titleEnabled: true | false;
    colorPaletteEnabled: true | false;
    fontEnabled: true | false;
}

// export const defaultChartSettings: ChartSettings = {
//   // this is for base charts like line, bar, area
//     series: 'multiple',
//     xAxis: true,
//     yAxis: true,
//     category: true,
//     // list charts that can be combined with this chart type
//     possibleChartCombinations: ['line', 'bar', 'area', 'scatter'],
// };

// export const tableChartSettings: ChartSettings = {
//   // this is for base charts like line, bar, area
//     series: 'multiple',
//     xAxis: true,
//     yAxis: true,
//     category: true,
//     // list charts that can be combined with this chart type
//     possibleChartCombinations: ['table'],
// };

// export const pieChartSettings: ChartSettings = {
//     series: 'single',
//     xAxis: false,
//     yAxis: false,
//     category: true,
// };

// export const singleCategoryChartSettings: ChartSettings = {
//     series: 'single',
//     xAxis: false,
//     yAxis: false,
//     category: false,
// };

// export const heatmapChartSettings: ChartSettings = {
//     series: 'multiple',
//     xAxis: true,
//     yAxis: true,
//     category: true,
//     // list charts that can be combined with this chart type
//     possibleChartCombinations: ['heatmap'],
// };

// export const boxplotChartSettings: ChartSettings = {
//     series: 'multiple',
//     xAxis: true,
//     yAxis: true,
//     category: true,
//     // list charts that can be combined with this chart type
//     possibleChartCombinations: ['boxplot', 'scatter'],
// };

/// This manages the setting and configuration of chart types and how their UI components are rendered
/**
 * Defines the configuration and behavior for different chart types.
 * @property type - The type of the chart.
 * @property enabled - Indicates if the chart type is enabled.
 * @property icon - The icon representing the chart type.
 * @property chartSettings - The settings and configuration for the chart type.
 * @property name - The display name of the chart type.
 */
export interface ChartTypeObject {
    type: EChartType;
    enabled: boolean;
    icon: React.ReactNode;
    chartSettings: ChartSettings;
    name: string;
    //canCombine: boolean;
}

/**
 * Defines the available fonts for chart text elements.
 */
export const chartFonts = [
    'Arial',
    'Verdana',
    'Helvetica',
    'Tahoma',
    'Trebuchet MS',
    'Times New Roman',
    'Georgia',
    'Courier New',
    'Comic Sans MS',
    'Impact',
    'Lucida Console',
    'Calibri',
    'Cambria',
    'Geologica Light'
];

export const defaultChartFont = 'Geologica Light';


/**
 * ChartAxisObject defines the configuration for a chart axis (xAxis or yAxis).
 * 
 * @property id - Unique identifier for the axis.
 * @property type - The axis type: 'value', 'category', 'time', or 'log'.
 * @property name - Display name for the axis.
 * @property min - Minimum value for the axis (optional).
 * @property max - Maximum value for the axis (optional).
 * @property show - Whether the axis is visible (optional).
 * @property interval - Interval between axis ticks (optional).
 * @property offset - Offset position for the axis (optional).
 * @property startValue - Starting value for the axis (optional).
 * @property position - Position of the axis: 'left', 'right', 'top', or 'bottom' (optional).
 * @property axisLabel - Configuration for axis labels (optional):
 *   @property formatter - Function to format axis label values. Accepts value and options.
 *   @property fontFamily - Font family for axis labels.
 *   @property rotate - Rotation angle for axis labels.
 *   @property fontSize - Font size for axis labels.
 *   @property fontWeight - Font weight for axis labels.
 *   @property fontStyle - Font style for axis labels.
 *   @property color - Text color for axis labels.
 *   @property formatStyle - Custom style string for formatting (optional).
 *   @property formatOptions - Additional options for formatting (optional).
 */
export interface ChartAxisObject {
    id: string;
    type: 'value' | 'category' | 'time' | 'log';
    name: string;
    min?: number;
    max?: number;
    axisConfig?: 'primary' | 'secondary';
    show?: boolean;
    data?: any[];
    axisType: 'xAxis' | 'yAxis';
    interval?: number;
    nameLocation?: string;
    nameGap?: number;
    nameTextStyle?: any;
    offset?: number;
    axisTick?: any;
    startValue?: number;
    position?: 'left' | 'right' | 'top' | 'bottom';
    axisLabel?: {
        interval?: number | 'auto';
        formatter?: (value: any, options: any) => string;
        //formatter?: string;
        fontFamily?: string;
        rotate?: number;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter';
        fontStyle?: 'normal' | 'italic' | 'oblique';
        color?: string;

         // 🔹 Custom fields for formatting
        formatStyle?: string
        formatOptions?: any;
    };
}

export function buildAxisConfig(
  axis: ChartAxisObject | ChartAxisObject[]
): any | any[] {
  const applyFormatter = (ax: ChartAxisObject) => ({
    ...ax,
    axisLabel: {
      ...ax.axisLabel,
      formatter: (value: any) => {
        if (!ax.axisLabel?.formatStyle) return value;
        return formatNumber(
          value,
          ax.axisLabel.formatStyle,
          ax.axisLabel.formatOptions
        );
      }
    }
  });

  if (Array.isArray(axis)) {
    return axis.map(applyFormatter);
  }

  return applyFormatter(axis);
}

/**
 * ChartTitleObject defines the configuration for the chart title.
 * 
 * @property show - Whether to display the chart title.
 * @property textStyle - Style configuration for the title text.
 * @property left - Position of the title: 'left', 'right', or 'center' (optional).
 * @property text - The actual title text (optional).
 */
export interface ChartTitleObject{
    show: boolean;

    textStyle: {
        fontFamily?: string;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter';
        fontStyle?: 'normal' | 'italic' | 'oblique';
        color?: string;
    };
    left?: 'left' | 'right' | 'center';
    text?: string;
}


/**
 * ChartLegendObject defines the configuration for the chart legend.
 * 
 * @property show - Whether to display the legend.
 * @property top - Vertical position of the legend: 'top', 'bottom', or 'middle' (optional).
 * @property left - Horizontal position of the legend: 'left', 'right', or 'center' (optional).
 * @property orient - Orientation of the legend: 'horizontal' or 'vertical' (optional).
 * @property itemStyle - Style configuration for legend items.
 */
export interface ChartLegendObject {
    show: boolean;
    top?: 'top' | 'bottom' | 'middle';
    left?: 'left' | 'right' | 'center';
    orient?: 'horizontal' | 'vertical';
    itemGap?: number;
    itemStyle: {
        color?: string;
        fontFamily?: string;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter';
        fontStyle?: 'normal' | 'italic' | 'oblique';
    };
}

export function buildFormatter(formatStyle?: string, formatOptions?: any): (value: any) => string {
  if (!formatStyle) {
    return (value: any) => String(value);
  }
  // Use your custom formatNumber utility for other styles
  return (value: any) => formatNumber(value, formatStyle, formatOptions);
}

// create custom settings for a big number chart
export interface ChartBigNumberObject {
    itemStyle: {
        color?: string;
        fontFamily?: string;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter';
        fontStyle?: 'normal' | 'italic' | 'oblique';
    };
    formatter?: (value: number, options: any) => string;
    formatStyle: string;
    formatOptions?: any;
    subTitle: string;
    subItemStyle: {
        color?: string;
        fontFamily?: string;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter';
        fontStyle?: 'normal' | 'italic' | 'oblique';
    };
}

/**
 * ChartObject defines the overall configuration for a chart, including axes, title, legend, and color.
 * 
 * @property color - Main color for the chart (optional).
 * @property title - Chart title configuration.
 * @property legend - Chart legend configuration (optional).
 * @property yAxis - Array of y-axis configurations.
 * @property xAxis - Array of x-axis configurations.
 */
export interface ChartObject{
    color?: string;
    title: ChartTitleObject;
    legend?: ChartLegendObject;
    yAxis: ChartAxisObject[];
    xAxis: ChartAxisObject[];
    bigNumber?: ChartBigNumberObject;

}