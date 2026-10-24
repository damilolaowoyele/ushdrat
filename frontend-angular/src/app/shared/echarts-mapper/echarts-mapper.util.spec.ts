import { describe, it, expect } from 'vitest';
import { mapChartDataToEChartsOption } from './echarts-mapper.util';
import { ChartDataResponse } from '../../core/api/models';

describe('mapChartDataToEChartsOption', () => {
  const sampleResponse: ChartDataResponse = {
    labels: [
      {
        column_name: 'facility_name',
        values: ['Central Hospital', 'North Clinic', 'West Health Center']
      }
    ],
    data: [
      {
        column_name: 'ANC_Visits',
        values: [150, 80, 110],
        type: 'int'
      },
      {
        column_name: 'Deliveries',
        values: [40, 25, 30],
        type: 'int'
      }
    ]
  };

  it('should map standard bar chart configuration', () => {
    const option = mapChartDataToEChartsOption(sampleResponse, ['bar'], { title: 'Maternal Health Visits' });
    expect(option).toBeDefined();
    expect(option.title).toEqual(expect.objectContaining({ text: 'Maternal Health Visits' }));
    expect(Array.isArray(option.series)).toBe(true);
    expect((option.series as any[])?.length).toBe(2);

    const firstSeries = (option.series as any[])[0];
    expect(firstSeries.type).toBe('bar');
    expect(firstSeries.name).toBe('ANC_Visits');
    expect(firstSeries.data).toEqual([150, 80, 110]);

    const xAxis = option.xAxis as any;
    expect(xAxis.type).toBe('category');
    expect(xAxis.data).toEqual(['Central Hospital', 'North Clinic', 'West Health Center']);
  });

  it('should map line and area chart configurations', () => {
    const lineOption = mapChartDataToEChartsOption(sampleResponse, ['line', 'area']);
    const series = lineOption.series as any[];
    expect(series[0].type).toBe('line');
    expect(series[0].areaStyle).toBeUndefined();

    expect(series[1].type).toBe('line');
    expect(series[1].areaStyle).toBeDefined();
  });

  it('should map stacked bar configuration when stacked option is true', () => {
    const stackedOption = mapChartDataToEChartsOption(sampleResponse, ['bar'], { stacked: true });
    const series = stackedOption.series as any[];
    expect(series[0].stack).toBe('total');
    expect(series[1].stack).toBe('total');
  });

  it('should map pie chart correctly using labels and first metric', () => {
    const pieOption = mapChartDataToEChartsOption(sampleResponse, ['pie']);
    expect(pieOption.xAxis).toBeUndefined();
    expect(pieOption.yAxis).toBeUndefined();

    const series = pieOption.series as any[];
    expect(series.length).toBe(1);
    expect(series[0].type).toBe('pie');
    expect(series[0].data).toEqual([
      { name: 'Central Hospital', value: 150 },
      { name: 'North Clinic', value: 80 },
      { name: 'West Health Center', value: 110 }
    ]);
  });

  it('should map scatter chart configuration', () => {
    const scatterOption = mapChartDataToEChartsOption(sampleResponse, ['scatter']);
    const series = scatterOption.series as any[];
    expect(series[0].type).toBe('scatter');
  });

  it('should adapt X-axis labels and grid for large category counts (> 10 items)', () => {
    const longLabels = Array.from({ length: 15 }, (_, i) => `Facility Area Code ${i + 1}`);
    const largeResponse: ChartDataResponse = {
      labels: [{ column_name: 'facility', values: longLabels }],
      data: [{ column_name: 'Count', values: longLabels.map((_, i) => (i + 1) * 10), type: 'int' }]
    };

    const option = mapChartDataToEChartsOption(largeResponse, ['bar']);
    const xAxis = option.xAxis as any;
    expect(xAxis.axisLabel.interval).toBe('auto');
    expect(xAxis.axisLabel.rotate).toBe(45);
    expect(xAxis.axisLabel.hideOverlap).toBe(true);
    expect(xAxis.axisLabel.overflow).toBe('truncate');
    expect((option.grid as any).bottom).toBe('22%');
  });

  it('should configure container-aware pie chart radius, label overlap, and line styling', () => {
    const pieOption = mapChartDataToEChartsOption(sampleResponse, ['pie']);
    const pieSeries = (pieOption.series as any[])[0];

    expect(pieSeries.radius).toEqual(['36%', '64%']);
    expect(pieSeries.avoidLabelOverlap).toBe(true);
    expect(pieSeries.label.overflow).toBe('truncate');
    expect(pieSeries.labelLine.smooth).toBe(true);
  });

  it('should gracefully handle empty or malformed data response', () => {
    const emptyResponse = { labels: [], data: [] } as ChartDataResponse;
    const option = mapChartDataToEChartsOption(emptyResponse, ['bar']);
    expect(option).toBeDefined();
    expect(option.series).toEqual([]);
  });
});
