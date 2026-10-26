import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { AnalyticsApiService } from './analytics-api.service';
import {
  ChartDataRequest,
  ChartDataResponse,
  Dashboard,
  FacilityMartResponse,
  Indicator,
  PaginatedResponse,
  SavedChart,
  UniqueValuesResponse
} from '../../api/models';

describe('AnalyticsApiService', () => {
  let service: AnalyticsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AnalyticsApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AnalyticsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST /api/v1/chart-data for chart query', () => {
    const chartReq: ChartDataRequest = {
      dataset_id: 10,
      columns: ['state'],
      metrics: [{ column: 'cases', value: 'cases', name: 'cases', chart_type: 'bar', aggregation: 'sum' }]
    };

    const mockResponse: ChartDataResponse = {
      labels: [{ column_name: 'state', values: ['Abia', 'Adamawa'] }],
      data: [{ column_name: 'cases', values: [100, 200], type: 'bar' }]
    };

    service.queryChartData(chartReq).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/v1/chart-data');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(chartReq);
    req.flush(mockResponse);
  });

  it('should GET /api/v1/chart-data with dataset_id and unique_values query parameters', () => {
    const mockUniques: UniqueValuesResponse = {
      unique_values: ['Lagos', 'Kano', 'Rivers']
    };

    service.getUniqueValues(10, 'state', 'v1.0').subscribe((res) => {
      expect(res).toEqual(mockUniques);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/chart-data');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('dataset_id')).toBe('10');
    expect(req.request.params.get('unique_values')).toBe('state');
    expect(req.request.params.get('version')).toBe('v1.0');
    req.flush(mockUniques);
  });

  it('should GET /api/v1/charts', () => {
    const mockCharts: PaginatedResponse<SavedChart> = {
      total: 1,
      page: 1,
      items: [{ id: 1, name: 'Malaria Incidence', dataset_id: 5 }]
    };

    service.getCharts({ page: 1, pagesize: 10 }).subscribe((res) => {
      expect(res).toEqual(mockCharts);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/charts');
    expect(req.request.method).toBe('GET');
    req.flush(mockCharts);
  });

  it('should POST /api/v1/charts with FormData "chart" key and thumbnail file', () => {
    const chart: SavedChart = {
      name: 'Immunization Coverage',
      dataset_id: 8,
      chart_type: 'line'
    };
    const thumbnail = new Blob(['png-bytes'], { type: 'image/png' });

    service.createChart(chart, thumbnail).subscribe();

    const req = httpMock.expectOne('/api/v1/charts');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('chart')).toBe(true);
    expect(body.get('chart')).toBe(JSON.stringify(chart));
    expect(body.has('file')).toBe(true);
    req.flush({ id: 1, ...chart });
  });

  it('should PUT /api/v1/charts/:id with FormData "chart" key', () => {
    const chart: SavedChart = {
      id: 1,
      name: 'Updated Chart',
      dataset_id: 8
    };

    service.updateChart(1, chart).subscribe();

    const req = httpMock.expectOne('/api/v1/charts/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('chart')).toBe(true);
    expect(body.get('chart')).toBe(JSON.stringify(chart));
    req.flush({ id: 1, ...chart });
  });

  it('should DELETE /api/v1/charts/:id', () => {
    service.deleteChart(1).subscribe();
    const req = httpMock.expectOne('/api/v1/charts/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should GET /api/v1/dashboards', () => {
    service.getDashboards().subscribe();
    const req = httpMock.expectOne('/api/v1/dashboards');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, page: 1, items: [] });
  });

  it('should POST /api/v1/dashboards with FormData "dashboard" key', () => {
    const dashboard: Dashboard = {
      title: 'Executive KPI Dashboard',
      charts: [1, 2, 3]
    };

    service.createDashboard(dashboard).subscribe();

    const req = httpMock.expectOne('/api/v1/dashboards');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('dashboard')).toBe(true);
    expect(body.get('dashboard')).toBe(JSON.stringify(dashboard));
    req.flush({ id: 5, ...dashboard });
  });

  it('should PUT /api/v1/dashboards/:id with FormData "dashboard" key', () => {
    const dashboard: Dashboard = {
      id: 5,
      title: 'Updated KPI Dashboard'
    };

    service.updateDashboard(5, dashboard).subscribe();

    const req = httpMock.expectOne('/api/v1/dashboards/5');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('dashboard')).toBe(true);
    expect(body.get('dashboard')).toBe(JSON.stringify(dashboard));
    req.flush({ id: 5, ...dashboard });
  });

  it('should DELETE /api/v1/dashboards/:id', () => {
    service.deleteDashboard(5).subscribe();
    const req = httpMock.expectOne('/api/v1/dashboards/5');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should handle Indicators CRUD endpoints', () => {
    const newIndicator: Partial<Indicator> = {
      name: 'ANC 1st Visit Rate',
      code: 'IND_ANC1',
      factor: 100
    };

    service.createIndicator(newIndicator).subscribe();
    const createReq = httpMock.expectOne('/api/v1/indicators');
    expect(createReq.request.method).toBe('POST');
    expect(createReq.request.body).toEqual(newIndicator);
    createReq.flush({ id: 2, ...newIndicator });

    service.getIndicators({ page: 1 }).subscribe();
    const listReq = httpMock.expectOne((r) => r.url === '/api/v1/indicators');
    expect(listReq.request.method).toBe('GET');
    listReq.flush({ total: 1, page: 1, items: [{ id: 2, ...newIndicator }] });

    service.getIndicatorById(2).subscribe();
    const getReq = httpMock.expectOne('/api/v1/indicators/2');
    expect(getReq.request.method).toBe('GET');
    getReq.flush({ id: 2, ...newIndicator });

    service.updateIndicator(2, { name: 'Updated ANC' }).subscribe();
    const updateReq = httpMock.expectOne('/api/v1/indicators/2');
    expect(updateReq.request.method).toBe('PUT');
    updateReq.flush({ id: 2, name: 'Updated ANC' });

    service.deleteIndicator(2).subscribe();
    const delReq = httpMock.expectOne('/api/v1/indicators/2');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });

  it('should GET /api/v1/data-set-creator with pagination', () => {
    const mockRes: FacilityMartResponse = {
      data: [{ facility_id: 'F1', facility_name: 'General Hospital' }],
      total: 1
    };

    service.getDataSetCreatorData(2, 50).subscribe((res) => {
      expect(res).toEqual(mockRes);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/data-set-creator');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('50');
    req.flush(mockRes);
  });

  it('should POST /api/v1/data-set-creator', () => {
    service.generateDataSetCreatorData().subscribe();
    const req = httpMock.expectOne('/api/v1/data-set-creator');
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'ETL dispatched' });
  });

  it('should create reactive uniqueColumnValuesResource', () => {
    const datasetId = signal<number | undefined>(10);
    const column = signal<string | undefined>('state');
    const resource = service.uniqueColumnValuesResource(datasetId, column);

    expect(resource).toBeDefined();
    expect(typeof resource.status).toBe('function');
  });
});
