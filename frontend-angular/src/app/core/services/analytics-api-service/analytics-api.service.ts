import { inject, Injectable, Injector, Signal } from '@angular/core';
import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BaseQueryParams,
  ChartDataRequest,
  ChartDataResponse,
  Dashboard,
  FacilityMartResponse,
  Indicator,
  PaginatedResponse,
  SavedChart,
  UniqueValuesResponse
} from '../../api/models';
import { buildHttpParams } from '../../api/query-params.util';
import { buildJsonFormData } from '../../api/form-data.util';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsApiService {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  // ---------------------------------------------------------------------------
  // Chart Data & Dimension Unique Values
  // ---------------------------------------------------------------------------

  /**
   * Executes DuckDB query against dataset parquet and returns chart series and label arrays.
   * Endpoint: POST /api/v1/chart-data
   */
  queryChartData(request: ChartDataRequest): Observable<ChartDataResponse> {
    return this.http.post<ChartDataResponse>('/api/v1/chart-data', request);
  }

  /**
   * Retrieves unique distinct values for a specific dataset column (used for filter dropdowns).
   * Endpoint: GET /api/v1/chart-data?dataset_id=<id>&unique_values=<column>
   */
  getUniqueValues(
    datasetId: number,
    column: string,
    version?: string
  ): Observable<UniqueValuesResponse> {
    const params = buildHttpParams({
      dataset_id: datasetId,
      unique_values: column,
      version
    });
    return this.http.get<UniqueValuesResponse>('/api/v1/chart-data', { params });
  }

  // ---------------------------------------------------------------------------
  // Saved Charts CRUD
  // ---------------------------------------------------------------------------

  getCharts(params?: BaseQueryParams): Observable<PaginatedResponse<SavedChart>> {
    return this.http.get<PaginatedResponse<SavedChart>>('/api/v1/charts', {
      params: buildHttpParams(params)
    });
  }

  getChartById(id: number): Observable<SavedChart> {
    return this.http.get<SavedChart>(`/api/v1/charts/${id}`);
  }

  /**
   * Saves a new chart configuration with an optional thumbnail preview blob.
   * Multipart key: 'chart' (stringified JSON) and optional 'file'.
   * Endpoint: POST /api/v1/charts
   */
  createChart(chart: SavedChart, thumbnailBlob?: Blob | File): Observable<SavedChart> {
    const formData = buildJsonFormData('chart', chart, thumbnailBlob);
    return this.http.post<SavedChart>('/api/v1/charts', formData);
  }

  /**
   * Updates an existing chart configuration.
   * Endpoint: PUT /api/v1/charts/<id>
   */
  updateChart(
    id: number,
    chart: SavedChart,
    thumbnailBlob?: Blob | File
  ): Observable<SavedChart> {
    const formData = buildJsonFormData('chart', chart, thumbnailBlob);
    return this.http.put<SavedChart>(`/api/v1/charts/${id}`, formData);
  }

  deleteChart(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/charts/${id}`);
  }

  // ---------------------------------------------------------------------------
  // Dashboards CRUD
  // ---------------------------------------------------------------------------

  getDashboards(params?: BaseQueryParams): Observable<PaginatedResponse<Dashboard>> {
    return this.http.get<PaginatedResponse<Dashboard>>('/api/v1/dashboards', {
      params: buildHttpParams(params)
    });
  }

  getDashboardById(id: number): Observable<Dashboard> {
    return this.http.get<Dashboard>(`/api/v1/dashboards/${id}`);
  }

  /**
   * Creates a new dashboard layout.
   * Multipart key: 'dashboard' (stringified JSON) and optional 'file' thumbnail.
   * Endpoint: POST /api/v1/dashboards
   */
  createDashboard(
    dashboard: Dashboard,
    thumbnailBlob?: Blob | File
  ): Observable<Dashboard> {
    const formData = buildJsonFormData('dashboard', dashboard, thumbnailBlob);
    return this.http.post<Dashboard>('/api/v1/dashboards', formData);
  }

  /**
   * Updates an existing dashboard layout and charts grid.
   * Multipart key: 'dashboard' (stringified JSON) and optional 'file' thumbnail.
   * Endpoint: PUT /api/v1/dashboards/<id>
   */
  updateDashboard(
    id: number,
    dashboard: Dashboard,
    thumbnailBlob?: Blob | File
  ): Observable<Dashboard> {
    const formData = buildJsonFormData('dashboard', dashboard, thumbnailBlob);
    return this.http.put<Dashboard>(`/api/v1/dashboards/${id}`, formData);
  }

  deleteDashboard(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/dashboards/${id}`);
  }

  // ---------------------------------------------------------------------------
  // Indicators (Formula & DAG builder)
  // ---------------------------------------------------------------------------

  getIndicators(params?: BaseQueryParams): Observable<PaginatedResponse<Indicator>> {
    return this.http.get<PaginatedResponse<Indicator>>('/api/v1/indicators', {
      params: buildHttpParams(params)
    });
  }

  getIndicatorById(id: number): Observable<Indicator> {
    return this.http.get<Indicator>(`/api/v1/indicators/${id}`);
  }

  createIndicator(indicator: Partial<Indicator>): Observable<Indicator> {
    return this.http.post<Indicator>('/api/v1/indicators', indicator);
  }

  updateIndicator(id: number, indicator: Partial<Indicator>): Observable<Indicator> {
    return this.http.put<Indicator>(`/api/v1/indicators/${id}`, indicator);
  }

  deleteIndicator(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/indicators/${id}`);
  }

  // ---------------------------------------------------------------------------
  // Facility Mart (Data Set Creator)
  // ---------------------------------------------------------------------------

  getDataSetCreatorData(page = 1, pageSize = 20): Observable<FacilityMartResponse> {
    const params = buildHttpParams({ page, pageSize });
    return this.http.get<FacilityMartResponse>('/api/v1/data-set-creator', { params });
  }

  generateDataSetCreatorData(): Observable<unknown> {
    return this.http.post<unknown>('/api/v1/data-set-creator', {});
  }

  // ---------------------------------------------------------------------------
  // Reactive Signal Resources
  // ---------------------------------------------------------------------------

  /**
   * Creates an httpResource tracking unique column values for a selected column signal.
   */
  uniqueColumnValuesResource(
    datasetIdSignal: Signal<number | undefined>,
    columnSignal: Signal<string | undefined>
  ): HttpResourceRef<UniqueValuesResponse | undefined> {
    return httpResource<UniqueValuesResponse>(
      () => {
        const datasetId = datasetIdSignal();
        const column = columnSignal();
        if (!datasetId || !column) {
          return undefined;
        }
        return `/api/v1/chart-data?dataset_id=${datasetId}&unique_values=${encodeURIComponent(column)}`;
      },
      { injector: this.injector }
    );
  }
}
