import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { DashboardsComponent } from './dashboards.component';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { APP_ICONS } from '../../../core/icons';
import { ChartDataResponse, Dashboard, PaginatedResponse, SavedChart } from '../../../core/api/models';

echarts.use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

// Mock ResizeObserver for jsdom
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: typeof MockResizeObserver }).ResizeObserver = MockResizeObserver;

describe('DashboardsComponent', () => {
  let component: DashboardsComponent;
  let fixture: ComponentFixture<DashboardsComponent>;
  let mockAnalyticsApi: {
    getDashboards: ReturnType<typeof vi.fn>;
    getDashboardById: ReturnType<typeof vi.fn>;
    createDashboard: ReturnType<typeof vi.fn>;
    updateDashboard: ReturnType<typeof vi.fn>;
    deleteDashboard: ReturnType<typeof vi.fn>;
    getCharts: ReturnType<typeof vi.fn>;
    queryChartData: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockDashboards: PaginatedResponse<Dashboard> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 10,
        title: 'Facility Overview',
        charts: [
          {
            id: 1,
            name: 'Immunization Coverage',
            dataset_id: 101,
            chart_type: 'bar',
            dimensions: ['facility'],
            metrics: [{ column: 'coverage', aggregation: 'avg', chart_type: 'bar' }],
          },
        ],
        extra: { description: 'Overview dashboard' },
      },
    ],
  };

  const mockAvailableCharts: PaginatedResponse<SavedChart> = {
    total: 2,
    page: 1,
    items: [
      {
        id: 1,
        name: 'Immunization Coverage',
        dataset_id: 101,
        chart_type: 'bar',
        dimensions: ['facility'],
        metrics: [{ column: 'coverage', aggregation: 'avg', chart_type: 'bar' }],
      },
      {
        id: 2,
        name: 'ANC Attendance Trends',
        dataset_id: 102,
        chart_type: 'line',
        dimensions: ['period'],
        metrics: [{ column: 'visits', aggregation: 'sum', chart_type: 'line' }],
      },
    ],
  };

  const mockChartDataResponse: ChartDataResponse = {
    labels: [{ column_name: 'facility', values: ['Central Hospital', 'North Clinic'] }],
    data: [{ column_name: 'coverage', values: [85, 92], type: 'bar' }],
  };

  beforeEach(async () => {
    mockAnalyticsApi = {
      getDashboards: vi.fn().mockReturnValue(of(mockDashboards)),
      getDashboardById: vi.fn().mockReturnValue(of(mockDashboards.items[0])),
      createDashboard: vi.fn(),
      updateDashboard: vi.fn(),
      deleteDashboard: vi.fn(),
      getCharts: vi.fn().mockReturnValue(of(mockAvailableCharts)),
      queryChartData: vi.fn().mockReturnValue(of(mockChartDataResponse)),
    };

    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardsComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([{ path: 'analytics/dashboards/:id', component: DashboardsComponent }]),
        provideNzIcons(APP_ICONS),
        provideEchartsCore({ echarts }),
        { provide: AnalyticsApiService, useValue: mockAnalyticsApi },
        { provide: NzMessageService, useValue: mockMessageService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({}) },
            paramMap: of(convertToParamMap({})),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load dashboards in list mode', () => {
    expect(component).toBeTruthy();
    expect(component.mode()).toBe('list');
    expect(mockAnalyticsApi.getDashboards).toHaveBeenCalled();
    expect(component.dashboards().length).toBe(1);
  });

  it('should open create modal and create a new dashboard', () => {
    component.openCreateModal();
    expect(component.createModalVisible()).toBe(true);

    component.newTitleControl.setValue('New Health Operations Dashboard');
    component.newDescriptionControl.setValue('Testing create');

    const createdDashboard: Dashboard = {
      id: 99,
      title: 'New Health Operations Dashboard',
      charts: [],
    };
    mockAnalyticsApi.createDashboard.mockReturnValue(of(createdDashboard));

    component.submitCreateDashboard();

    expect(mockAnalyticsApi.createDashboard).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New Health Operations Dashboard',
      })
    );
    expect(mockMessageService.success).toHaveBeenCalled();
  });

  it('should delete a dashboard', () => {
    mockAnalyticsApi.deleteDashboard.mockReturnValue(of(undefined));

    component.deleteDashboard(10);

    expect(mockAnalyticsApi.deleteDashboard).toHaveBeenCalledWith(10);
    expect(component.dashboards().length).toBe(0);
    expect(mockMessageService.success).toHaveBeenCalledWith('Dashboard deleted.');
  });

  describe('Detail Mode', () => {
    it('should initialize and load widgets when entering detail mode', () => {
      component.loadDashboardDetail(10);

      expect(mockAnalyticsApi.getDashboardById).toHaveBeenCalledWith(10);
      expect(mockAnalyticsApi.getCharts).toHaveBeenCalled();
      expect(component.currentDashboard()?.id).toBe(10);
      expect(component.dashboardWidgets().length).toBe(1);
      expect(mockAnalyticsApi.queryChartData).toHaveBeenCalled();
    });

    it('should allow adding a new chart to the dashboard', () => {
      component.loadDashboardDetail(10);
      component.openAddChartModal();
      expect(component.addChartModalVisible()).toBe(true);

      component.selectedChartIdToAdd.setValue(2);
      component.submitAddChart();

      expect(component.dashboardWidgets().length).toBe(2);
      expect(component.dashboardWidgets()[1].chart.id).toBe(2);
      expect(mockMessageService.success).toHaveBeenCalled();
    });

    it('should save dashboard layout changes', () => {
      component.loadDashboardDetail(10);
      component.isEditMode.set(true);

      mockAnalyticsApi.updateDashboard.mockReturnValue(of(mockDashboards.items[0]));

      component.saveDashboardChanges();

      expect(mockAnalyticsApi.updateDashboard).toHaveBeenCalledWith(
        10,
        expect.objectContaining({
          id: 10,
          charts: expect.any(Array),
        })
      );
      expect(component.isEditMode()).toBe(false);
      expect(mockMessageService.success).toHaveBeenCalledWith('Dashboard layout saved successfully.');
    });
  });
});
