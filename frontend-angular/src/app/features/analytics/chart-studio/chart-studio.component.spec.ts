import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { provideEchartsCore } from 'ngx-echarts';
import { of } from 'rxjs';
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
    total: 1,
    page: 1,
    items: [
      {
        id: 10,
        name: 'National Health Dataset',
        slug: 'national-health-dataset'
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
          id: 10,
          name: 'National Health Dataset',
          columns: [{ name: 'facility', data_type: 'VARCHAR' }, { name: 'visits', data_type: 'INT' }],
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

  it('should add metrics and filter rows in builder mode', () => {
    component.viewMode.set('builder');
    component.datasetColumns.set(['facility', 'visits']);

    component.addMetric('visits', 'sum', 'bar');
    expect(component.metrics().length).toBe(1);
    expect(component.metrics()[0].column.value).toBe('visits');

    component.addFilter('facility', '=', 'Facility A');
    expect(component.filterRows().length).toBe(1);
    expect(component.filterRows()[0].column.value).toBe('facility');
  });

  it('should run query and map ECharts option and table rows', () => {
    component.viewMode.set('builder');
    component.chartForm.controls.datasetId.setValue(10);
    component.dimensionControl.setValue(['facility']);
    component.metrics.set([]);
    component.addMetric('visits', 'sum', 'bar');

    component.runQuery();

    expect(mockAnalyticsApi.queryChartData).toHaveBeenCalledWith({
      dataset_id: 10,
      columns: ['facility'],
      metrics: [
        {
          column: 'visits',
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

  it('should save a new chart', async () => {
    component.viewMode.set('builder');
    component.chartForm.controls.name.setValue('New Immunization Chart');
    component.chartForm.controls.datasetId.setValue(10);
    component.addMetric('visits', 'avg', 'line');

    await component.saveChart();

    expect(mockAnalyticsApi.createChart).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/analytics/charts']);
  });
});
