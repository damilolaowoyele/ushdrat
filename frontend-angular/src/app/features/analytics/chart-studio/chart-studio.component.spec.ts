import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { provideEchartsCore } from 'ngx-echarts';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { ChartStudioComponent } from './chart-studio.component';
import { APP_ICONS } from '../../../core/icons';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import { ChartDataResponse, Dataset, PaginatedResponse, SavedChart } from '../../../core/api/models';

class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
(globalThis as any).ResizeObserver = (globalThis as any).ResizeObserver || ResizeObserverMock;

describe('ChartStudioComponent', () => {
  let component: ChartStudioComponent;
  let fixture: ComponentFixture<ChartStudioComponent>;
  let mockAnalyticsApi: {
    getCharts: ReturnType<typeof vi.fn>;
    getChartById: ReturnType<typeof vi.fn>;
    queryChartData: ReturnType<typeof vi.fn>;
    getUniqueValues: ReturnType<typeof vi.fn>;
    createChart: ReturnType<typeof vi.fn>;
    updateChart: ReturnType<typeof vi.fn>;
    deleteChart: ReturnType<typeof vi.fn>;
  };
  let mockDatasetApi: {
    getDatasets: ReturnType<typeof vi.fn>;
    getDatasetDetail: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  const mockSavedCharts: PaginatedResponse<SavedChart> = {
    total: 2,
    page: 1,
    items: [
      {
        id: 1,
        name: 'ANC Trends by Facility',
        dataset_id: 10,
        chart_type: 'bar',
        uid: 'anc-chart-uid'
      },
      {
        id: 2,
        name: 'Immunization Coverage Pie',
        dataset_id: 10,
        chart_type: 'pie',
        uid: 'immu-pie-uid'
      }
    ]
  };

  const mockDatasets: PaginatedResponse<Dataset> = {
    total: 2,
    page: 1,
    items: [
      {
        id: 9,
        name: 'test facility ingestion 30 rows',
        slug: 'test-facility-ingestion-30-rows',
        is_public: false
      } as Dataset,
      {
        id: 15,
        name: 'test facility ingestion 30 rows',
        slug: 'test-facility-ingestion-30-rows-1',
        is_public: true
      } as Dataset
    ]
  };

  const mockChartDataResponse: ChartDataResponse = {
    labels: [
      {
        column_name: 'facility',
        values: ['Facility A', 'Facility B']
      }
    ],
    data: [
      {
        column_name: 'visits',
        values: [100, 200],
        type: 'int'
      }
    ]
  };

  beforeEach(async () => {
    mockAnalyticsApi = {
      getCharts: vi.fn().mockReturnValue(of(mockSavedCharts)),
      getChartById: vi.fn().mockReturnValue(of(mockSavedCharts.items[0])),
      queryChartData: vi.fn().mockReturnValue(of(mockChartDataResponse)),
      getUniqueValues: vi.fn().mockReturnValue(of({ unique_values: ['Facility A', 'Facility B'] })),
      createChart: vi.fn().mockReturnValue(of({ id: 99, name: 'New Chart' } as SavedChart)),
      updateChart: vi.fn().mockReturnValue(of({ id: 1, name: 'Updated Chart' } as SavedChart)),
      deleteChart: vi.fn().mockReturnValue(of(undefined))
    };

    mockDatasetApi = {
      getDatasets: vi.fn().mockReturnValue(of(mockDatasets)),
      getDatasetDetail: vi.fn().mockReturnValue(
        of({
          id: 15,
          name: 'test facility ingestion 30 rows',
          columns: [
            { name: 'facility', data_type: 'VARCHAR' },
            { name: 'visits', data_type: 'INT' },
            { name: 'admissions', data_type: 'INT' }
          ],
          versions: [{ version_code: 'v1' }]
        } as any)
      )
    };

    await TestBed.configureTestingModule({
      imports: [ChartStudioComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        provideEchartsCore({
          echarts: () => import('echarts')
        }),
        { provide: AnalyticsApiService, useValue: mockAnalyticsApi },
        { provide: DatasetApiService, useValue: mockDatasetApi }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(ChartStudioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load saved charts in catalog mode', () => {
    expect(component).toBeTruthy();
    expect(component.viewMode()).toBe('catalog');
    expect(mockAnalyticsApi.getCharts).toHaveBeenCalled();
    expect(component.savedCharts().length).toBe(2);
  });

  it('should filter charts by search term', () => {
    component.searchFilter.setValue('ANC');
    expect(component.filteredCharts().length).toBe(1);
    expect(component.filteredCharts()[0].name).toBe('ANC Trends by Facility');
  });

  it('should navigate to new chart builder', () => {
    component.openNewChart();
    expect(router.navigate).toHaveBeenCalledWith(['/analytics/charts/new']);
  });

  it('should distinguish duplicate dataset names in selector labels', () => {
    const dsPrivate = mockDatasets.items[0];
    const dsPublic = mockDatasets.items[1];

    expect(component.getDatasetOptionLabel(dsPrivate)).toBe(
      'test facility ingestion 30 rows (test-facility-ingestion-30-rows · Private)'
    );
    expect(component.getDatasetOptionLabel(dsPublic)).toBe(
      'test facility ingestion 30 rows (test-facility-ingestion-30-rows-1 · Public)'
    );
  });

  it('should submit metric payload honoring the backend API contract (value, name, aggregation, chart_type)', () => {
    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');

    component.runQuery();

    expect(mockAnalyticsApi.queryChartData).toHaveBeenCalledWith({
      dataset_id: 15,
      columns: ['facility'],
      metrics: [
        {
          column: 'visits',
          value: 'visits',
          name: 'visits',
          aggregation: 'sum',
          chart_type: 'bar',
          label: 'sum(visits)'
        }
      ],
      filters: undefined,
      version: undefined
    });

    expect(component.chartOption()).toBeTruthy();
    expect(component.tableHeaders()).toEqual(['facility', 'visits']);
    expect(component.tableRows().length).toBe(2);
  });

  it('should handle multiple metrics with unique column aliases', () => {
    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'line');
    component.addMetric('admissions', 'avg', 'line');

    component.runQuery();

    expect(mockAnalyticsApi.queryChartData).toHaveBeenCalledWith({
      dataset_id: 15,
      columns: ['facility'],
      metrics: [
        {
          column: 'visits',
          value: 'visits',
          name: 'visits',
          aggregation: 'sum',
          chart_type: 'line',
          label: 'sum(visits)'
        },
        {
          column: 'admissions',
          value: 'admissions',
          name: 'admissions',
          aggregation: 'avg',
          chart_type: 'line',
          label: 'avg(admissions)'
        }
      ],
      filters: undefined,
      version: undefined
    });
  });

  it('should assign distinct aliases when multiple metrics target the same column', () => {
    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');
    component.addMetric('visits', 'avg', 'bar');

    component.runQuery();

    expect(mockAnalyticsApi.queryChartData).toHaveBeenCalledWith({
      dataset_id: 15,
      columns: ['facility'],
      metrics: [
        {
          column: 'visits',
          value: 'visits',
          name: 'visits_sum',
          aggregation: 'sum',
          chart_type: 'bar',
          label: 'sum(visits)'
        },
        {
          column: 'visits',
          value: 'visits',
          name: 'visits_avg',
          aggregation: 'avg',
          chart_type: 'bar',
          label: 'avg(visits)'
        }
      ],
      filters: undefined,
      version: undefined
    });
  });

  it('should render pie chart type correctly', () => {
    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'pie');

    component.runQuery();

    expect(component.chartOption()).toBeTruthy();
    const series = (component.chartOption() as any)?.series?.[0];
    expect(series?.type).toBe('pie');
  });

  it('should handle empty result records gracefully without breaking canvas', () => {
    mockAnalyticsApi.queryChartData.mockReturnValueOnce(
      of({
        labels: [{ column_name: 'facility', values: [] }],
        data: [{ column_name: 'visits', values: [], type: 'int' }]
      })
    );

    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');

    component.runQuery();

    expect(component.chartOption()).toBeNull();
    expect(component.queryError()).toBe('Query executed successfully, but returned no data records.');
  });

  it('should format backend query HTTP 500 failure clearly and clear stale chart options', () => {
    const error500 = new HttpErrorResponse({
      status: 500,
      statusText: 'INTERNAL SERVER ERROR',
      url: '/api/v1/chart-data',
      error: '<html>Flask Internal Error</html>'
    });
    mockAnalyticsApi.queryChartData.mockReturnValueOnce(throwError(() => error500));

    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(15);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');

    component.runQuery();

    expect(component.chartOption()).toBeNull();
    expect(component.queryError()).toBe(
      'Backend error (HTTP 500): Query execution failed in DuckDB engine.'
    );
  });

  it('should format access denied (403) and not found (404) schema loading errors', () => {
    const error403 = new HttpErrorResponse({
      status: 403,
      statusText: 'Forbidden',
      url: '/hub_api/test-facility-ingestion-30-rows'
    });
    mockDatasetApi.getDatasetDetail.mockReturnValueOnce(throwError(() => error403));

    component.onDatasetChange(9); // Private dataset

    expect(component.loadingDatasetInfo()).toBe(false);
    expect(component.datasetColumns().length).toBe(0);
    expect(component.schemaError()).toBe(
      "Access denied: You do not have permission to view 'test facility ingestion 30 rows' (test-facility-ingestion-30-rows)."
    );

    const error404 = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
      url: '/hub_api/non-existent'
    });
    mockDatasetApi.getDatasetDetail.mockReturnValueOnce(throwError(() => error404));

    component.onDatasetChange(15);

    expect(component.schemaError()).toBe(
      "Dataset not found: 'test-facility-ingestion-30-rows-1' could not be located on the server."
    );
  });

  it('should save a new chart including data array and metric contracts', async () => {
    component.viewMode.set('builder');
    component.chartForm.controls.name.setValue('Facility Visits Bar Chart');
    component.chartForm.controls.datasetId.setValue(15);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');

    await component.saveChart();

    expect(mockAnalyticsApi.createChart).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Facility Visits Bar Chart',
        dataset_id: 15,
        chart_type: 'bar',
        metrics: [
          expect.objectContaining({
            column: 'visits',
            value: 'visits',
            name: 'visits',
            aggregation: 'sum',
            chart_type: 'bar'
          })
        ],
        data: expect.any(Array)
      }),
      undefined
    );
    expect(router.navigate).toHaveBeenCalledWith(['/analytics/charts']);
  });
});
