import type { EChartsOption, SeriesOption } from 'echarts';
import { ChartDataResponse } from '../../core/api/models';

export interface ChartMapperConfig {
  title?: string;
  subtitle?: string;
  stacked?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right' | 'none';
  showToolbox?: boolean;
  colors?: string[];
  xAxisName?: string;
  yAxisName?: string;
  darkMode?: boolean;
}

const DEFAULT_PALETTE = [
  '#4f46e5', // Indigo (Brand Primary)
  '#0d9488', // Teal
  '#7c3aed', // Purple
  '#ea580c', // Orange
  '#0284c7', // Sky
  '#2563eb', // Blue
  '#65a30d', // Lime
  '#db2777', // Pink
  '#d97706', // Amber
  '#dc2626', // Red
];

/**
 * Maps Flask `/api/v1/chart-data` response into an Apache ECharts configuration.
 * Supports bar, line, area, stack, pie, and scatter series types.
 */
export function mapChartDataToEChartsOption(
  response: ChartDataResponse,
  chartTypes: string[] = ['bar'],
  optionsConfig: ChartMapperConfig = {}
): EChartsOption {
  if (!response || !response.labels || !response.data) {
    return {
      title: optionsConfig.title ? { text: optionsConfig.title } : undefined,
      series: []
    };
  }

  // Derive X-axis category labels
  const rawLabels = response.labels;
  const labelCount = rawLabels[0]?.values?.length || 0;
  const categories: string[] = [];

  for (let i = 0; i < labelCount; i++) {
    const parts = rawLabels
      .map((l) => (l.values && l.values[i] !== undefined && l.values[i] !== null ? String(l.values[i]) : ''))
      .filter(Boolean);
    categories.push(parts.join(' - ') || `Category ${i + 1}`);
  }

  // Primary chart type determination
  const primaryType = (chartTypes[0] || 'bar').toLowerCase();
  const isPie = primaryType === 'pie';
  const isDarkMode = !!optionsConfig.darkMode;
  const textColor = isDarkMode ? '#cbd5e1' : '#475569';
  const axisLineColor = isDarkMode ? '#334155' : '#e2e8f0';
  const splitLineColor = isDarkMode ? '#1e293b' : '#f1f5f9';

  // Base Option Structure
  const option: EChartsOption = {
    color: optionsConfig.colors || DEFAULT_PALETTE,
    textStyle: {
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    title: optionsConfig.title
      ? {
          text: optionsConfig.title,
          subtext: optionsConfig.subtitle,
          left: 'left',
          textStyle: {
            fontSize: 14,
            fontWeight: 600,
            color: isDarkMode ? '#f8fafc' : '#0f172a'
          },
          subtextStyle: {
            fontSize: 12,
            color: textColor
          }
        }
      : undefined,
    tooltip: isPie
      ? {
          trigger: 'item',
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          borderColor: '#334155',
          borderWidth: 1,
          padding: [8, 12],
          textStyle: { color: '#f8fafc', fontSize: 12 },
          formatter: '{b}: {c} ({d}%)'
        }
      : {
          trigger: 'axis',
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          borderColor: '#334155',
          borderWidth: 1,
          padding: [8, 12],
          textStyle: { color: '#f8fafc', fontSize: 12 },
          axisPointer: {
            type: 'cross',
            crossStyle: { color: '#94a3b8' }
          }
        },
    toolbox: optionsConfig.showToolbox !== false
      ? {
          feature: {
            saveAsImage: { title: 'Save Image' },
            dataView: { title: 'Data View', readOnly: true },
            restore: { title: 'Reset' }
          },
          top: 0,
          right: 10
        }
      : undefined
  };

  // Configure Legend
  if (optionsConfig.legendPosition !== 'none') {
    option.legend = {
      type: 'scroll',
      orient: optionsConfig.legendPosition === 'left' || optionsConfig.legendPosition === 'right' ? 'vertical' : 'horizontal',
      top: optionsConfig.legendPosition === 'top' ? 25 : undefined,
      bottom: optionsConfig.legendPosition === 'bottom' || !optionsConfig.legendPosition ? 0 : undefined,
      left: optionsConfig.legendPosition === 'left' ? 0 : (optionsConfig.legendPosition === 'right' ? undefined : 'center'),
      right: optionsConfig.legendPosition === 'right' ? 0 : undefined,
      textStyle: { color: textColor }
    };
  }

  // PIE CHART PATH
  if (isPie) {
    const firstMetric = response.data[0];
    const pieData = categories.map((cat, idx) => ({
      name: cat,
      value: Number(firstMetric?.values?.[idx] ?? 0)
    }));

    option.series = [
      {
        name: firstMetric?.column_name || 'Value',
        type: 'pie',
        radius: ['36%', '64%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: isDarkMode ? '#0f172a' : '#ffffff',
          borderWidth: 2
        },
        label: {
          show: true,
          color: textColor,
          fontSize: 11,
          overflow: 'truncate',
          formatter: '{b}: {d}%'
        },
        labelLine: {
          length: 8,
          length2: 10,
          smooth: true
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 13,
            fontWeight: 'bold'
          }
        },
        data: pieData
      }
    ];

    return option;
  }

  // CARTESIAN (Bar, Line, Area, Stack, Scatter) PATH
  const hasRotatedLabels = categories.length > 6;
  const gridBottom = optionsConfig.legendPosition === 'bottom' || !optionsConfig.legendPosition
    ? (hasRotatedLabels ? (categories.length > 12 ? '22%' : '16%') : '12%')
    : (hasRotatedLabels ? (categories.length > 12 ? '18%' : '14%') : '8%');

  option.grid = {
    left: '3%',
    right: '4%',
    bottom: gridBottom,
    top: optionsConfig.title ? '16%' : '10%',
    containLabel: true
  };

  option.xAxis = {
    type: 'category',
    data: categories,
    name: optionsConfig.xAxisName,
    axisTick: { alignWithLabel: true },
    axisLine: { lineStyle: { color: axisLineColor } },
    axisLabel: {
      color: textColor,
      interval: categories.length > 10 ? 'auto' : 0,
      rotate: categories.length > 6 ? (categories.length > 12 ? 45 : 30) : 0,
      overflow: 'truncate',
      width: categories.length > 8 ? 64 : 96,
      ellipsis: '...',
      hideOverlap: true
    }
  };

  option.yAxis = {
    type: 'value',
    name: optionsConfig.yAxisName,
    axisLine: { lineStyle: { color: axisLineColor } },
    splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
    axisLabel: { color: textColor }
  };

  const seriesList: SeriesOption[] = response.data.map((metric, idx) => {
    const requestedType = (chartTypes[idx] || chartTypes[0] || 'bar').toLowerCase();
    const isStacked = optionsConfig.stacked || requestedType === 'stack';

    if (requestedType === 'line') {
      return {
        name: metric.column_name,
        type: 'line',
        smooth: true,
        data: metric.values as number[],
        stack: isStacked ? 'total' : undefined
      };
    }

    if (requestedType === 'area') {
      return {
        name: metric.column_name,
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.35 },
        data: metric.values as number[],
        stack: isStacked ? 'total' : undefined
      };
    }

    if (requestedType === 'scatter') {
      return {
        name: metric.column_name,
        type: 'scatter',
        symbolSize: 12,
        data: metric.values as number[]
      };
    }

    // Default to Bar
    return {
      name: metric.column_name,
      type: 'bar',
      data: metric.values as number[],
      stack: isStacked ? 'total' : undefined,
      barMaxWidth: 48,
      itemStyle: {
        borderRadius: isStacked ? [0, 0, 0, 0] : [4, 4, 0, 0]
      }
    };
  });

  option.series = seriesList;
  return option;
}
