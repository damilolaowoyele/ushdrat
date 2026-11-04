import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzMessageService } from 'ng-zorro-antd/message';
import { EchartsCardComponent } from '../../../shared/echarts-card/echarts-card.component';
import { mapChartDataToEChartsOption } from '../../../shared/echarts-mapper/echarts-mapper.util';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  ChartDataRequest,
  ChartDataRequestMetric,
  ChartDataResponse,
  ChartMetric,
  Dataset,
  FilterOption,
  PaginatedResponse,
  SavedChart
} from '../../../core/api/models';
import type { EChartsOption } from 'echarts';

export interface MetricRowControls {
  column: FormControl<string>;
  aggregation: FormControl<string>;
  chart_type: FormControl<string>;
}

export interface FilterRowControls {
  column: FormControl<string>;
  operator: FormControl<string>;
  value: FormControl<any>;
  distinctValues: any[];
  loadingValues: boolean;
}

@Component({
  selector: 'app-chart-studio',
  imports: [
    ReactiveFormsModule,
    UpperCasePipe,
    NzCardModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzIconModule,
    NzTagModule,
    NzTableModule,
    NzTabsModule,
    NzSwitchModule,
    NzSpinModule,
    NzAlertModule,
    NzEmptyModule,
    NzPopconfirmModule,
    EchartsCardComponent
  ],
  templateUrl: './chart-studio.component.html',
  styleUrl: './chart-studio.component.css'
})
export class ChartStudioComponent implements OnInit {
  private readonly analyticsApi = inject(AnalyticsApiService);
  private readonly datasetApi = inject(DatasetApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly message = inject(NzMessageService);

  readonly chartCard = viewChild(EchartsCardComponent);

  // View state: 'catalog' | 'builder'
  readonly viewMode = signal<'catalog' | 'builder'>('catalog');
  readonly editingChartId = signal<number | null>(null);

  // Catalog State
  readonly savedCharts = signal<SavedChart[]>([]);
  readonly loadingCharts = signal<boolean>(false);
  readonly searchFilter = new FormControl<string>('', { nonNullable: true });

  // Builder State
  readonly chartForm = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    datasetId: new FormControl<number | null>(null, [Validators.required]),
    version: new FormControl<string>('', { nonNullable: true }),
    title: new FormControl<string>('', { nonNullable: true }),
    subtitle: new FormControl<string>('', { nonNullable: true }),
    legendPosition: new FormControl<'top' | 'bottom' | 'left' | 'right' | 'none'>('bottom', { nonNullable: true }),
    stacked: new FormControl<boolean>(false, { nonNullable: true }),
    xAxisName: new FormControl<string>('', { nonNullable: true }),
    yAxisName: new FormControl<string>('', { nonNullable: true }),
    isPublic: new FormControl<boolean>(false, { nonNullable: true })
  });

  readonly dimensionControl = new FormControl<string[]>([], { nonNullable: true });
  readonly metrics = signal<MetricRowControls[]>([]);
  readonly filterRows = signal<FilterRowControls[]>([]);

  readonly availableDatasets = signal<Dataset[]>([]);
  readonly datasetColumns = signal<string[]>([]);
  readonly datasetVersions = signal<string[]>([]);
  readonly loadingDatasetInfo = signal<boolean>(false);
  readonly schemaError = signal<string | null>(null);

  // Live Query / Canvas State
  readonly isQuerying = signal<boolean>(false);
  readonly queryError = signal<string | null>(null);
  readonly chartDataResult = signal<ChartDataResponse | null>(null);
  readonly chartOption = signal<EChartsOption | null>(null);
  readonly isSaving = signal<boolean>(false);

  // Aggregated Data Table columns and rows
  readonly tableHeaders = signal<string[]>([]);
  readonly tableRows = signal<Record<string, any>[]>([]);

  readonly aggregations = ['sum', 'avg', 'count', 'min', 'max'];
  readonly chartTypes = ['bar', 'line', 'area', 'pie', 'scatter'];
  readonly filterOperators = ['=', '!=', '>', '<', '>=', '<=', 'IN', 'LIKE'];

  ngOnInit(): void {
    this.route.url.subscribe(() => {
      this.initRouteState();
    });
    this.chartForm.controls.datasetId.valueChanges.subscribe((id) => {
      this.onDatasetChange(id);
    });
    this.loadCatalog();
    this.loadAvailableDatasets();
  }

  initRouteState(): void {
    const segments = this.route.snapshot.url.map((s) => s.path);
    const last = segments[segments.length - 1];

    if (last === 'new') {
      this.viewMode.set('builder');
      this.editingChartId.set(null);
      this.resetBuilderForm();
    } else if (last && !isNaN(Number(last))) {
      this.viewMode.set('builder');
      const id = Number(last);
      this.editingChartId.set(id);
      this.loadChartForEditing(id);
    } else {
      this.viewMode.set('catalog');
      this.editingChartId.set(null);
      this.loadCatalog();
    }
  }

  // ---------------------------------------------------------------------------
  // Catalog Actions
  // ---------------------------------------------------------------------------

  loadCatalog(): void {
    this.loadingCharts.set(true);
    this.analyticsApi.getCharts({ paging: 'false' }).subscribe({
      next: (res) => {
        this.loadingCharts.set(false);
        if (res && Array.isArray(res.items)) {
          this.savedCharts.set(res.items);
        } else if (Array.isArray(res)) {
          this.savedCharts.set(res);
        }
      },
      error: () => {
        this.loadingCharts.set(false);
      }
    });
  }

  filteredCharts(): SavedChart[] {
    const q = this.searchFilter.value.trim().toLowerCase();
    if (!q) return this.savedCharts();
    return this.savedCharts().filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.chart_type && c.chart_type.toLowerCase().includes(q))
    );
  }

  deleteChart(id: number, event?: MouseEvent): void {
    event?.stopPropagation();
    this.analyticsApi.deleteChart(id).subscribe({
      next: () => {
        this.message.success('Chart deleted successfully');
        this.savedCharts.update((list) => list.filter((c) => c.id !== id));
      },
      error: (err) => {
        this.message.error(err?.error?.message || 'Failed to delete chart');
      }
    });
  }

  openNewChart(): void {
    this.router.navigate(['/analytics/charts/new']);
  }

  openEditChart(id: number): void {
    this.router.navigate(['/analytics/charts', id]);
  }

  backToCatalog(): void {
    this.router.navigate(['/analytics/charts']);
  }

  // ---------------------------------------------------------------------------
  // Builder Actions
  // ---------------------------------------------------------------------------

  getChartSubtitle(chart: SavedChart): string {
    const subtitle = chart.options?.['subtitle'];
    if (typeof subtitle === 'string' && subtitle) return subtitle;
    const title = chart.options?.['title'];
    if (typeof title === 'string' && title) return title;
    return 'Custom metric visualization';
  }

  getDatasetOptionLabel(ds: Dataset): string {
    const visibility = ds.is_public ? 'Public' : 'Private';
    return `${ds.name} (${ds.slug} · ${visibility})`;
  }

  loadAvailableDatasets(): void {
    this.datasetApi.getDatasets({ paging: 'false' }).subscribe({
      next: (res: PaginatedResponse<Dataset>) => {
        if (res && Array.isArray(res.items)) {
          this.availableDatasets.set(res.items);
        }
      },
      error: () => {}
    });
  }

  onDatasetChange(datasetId: number | null): void {
    if (!datasetId) {
      this.datasetColumns.set([]);
      this.datasetVersions.set([]);
      this.schemaError.set(null);
      return;
    }

    const ds = this.availableDatasets().find((d) => d.id === datasetId);
    if (!ds) {
      this.datasetColumns.set([]);
      this.datasetVersions.set([]);
      this.schemaError.set(`Dataset with ID ${datasetId} was not found in catalog.`);
      return;
    }

    this.schemaError.set(null);
    this.loadingDatasetInfo.set(true);
    const slug = ds.slug || String(ds.id);

    this.datasetApi.getDatasetDetail(slug).subscribe({
      next: (detail: any) => {
        this.loadingDatasetInfo.set(false);
        if (detail?.columns && Array.isArray(detail.columns) && detail.columns.length > 0) {
          this.datasetColumns.set(detail.columns.map((c: any) => c.name));
        } else {
          this.datasetColumns.set([]);
          this.schemaError.set(`No columns found for dataset '${ds.name}'.`);
        }

        if (detail?.versions && Array.isArray(detail.versions)) {
          this.datasetVersions.set(detail.versions.map((v: any) => v.version_code));
        } else {
          this.datasetVersions.set([]);
        }

        // Initialize default metric if empty
        if (this.metrics().length === 0 && this.datasetColumns().length > 0) {
          this.addMetric(this.datasetColumns()[0], 'sum', 'bar');
        }
      },
      error: (err: HttpErrorResponse | any) => {
        this.loadingDatasetInfo.set(false);
        this.datasetColumns.set([]);
        this.datasetVersions.set([]);
        let errorMsg = 'Failed to load dataset columns and schema';
        if (err?.status === 401) {
          errorMsg = 'Authentication required. Please sign in to access this dataset.';
        } else if (err?.status === 403) {
          errorMsg = `Access denied: You do not have permission to view '${ds.name}' (${ds.slug}).`;
        } else if (err?.status === 404) {
          errorMsg = `Dataset not found: '${slug}' could not be located on the server.`;
        } else if (err?.status >= 500) {
          errorMsg = 'Server error occurred while loading dataset schema. Please try again later.';
        } else if (err?.status === 0) {
          errorMsg = 'Network error: Unable to reach the server. Please check your connection.';
        } else if (err?.error?.message && typeof err.error.message === 'string') {
          errorMsg = err.error.message;
        }
        this.schemaError.set(errorMsg);
        this.message.error(errorMsg);
      }
    });
  }

  addMetric(col?: string, agg = 'sum', type = 'bar'): void {
    const defaultCol = col || this.datasetColumns()[0] || '';
    this.metrics.update((m) => [
      ...m,
      {
        column: new FormControl(defaultCol, { nonNullable: true }),
        aggregation: new FormControl(agg, { nonNullable: true }),
        chart_type: new FormControl(type, { nonNullable: true })
      }
    ]);
  }

  removeMetric(index: number): void {
    this.metrics.update((m) => m.filter((_, i) => i !== index));
  }

  addFilter(col?: string, op = '=', val: any = ''): void {
    const defaultCol = col || this.datasetColumns()[0] || '';
    const filterRow: FilterRowControls = {
      column: new FormControl(defaultCol, { nonNullable: true }),
      operator: new FormControl(op, { nonNullable: true }),
      value: new FormControl(val),
      distinctValues: [],
      loadingValues: false
    };

    filterRow.column.valueChanges.subscribe((newCol) => {
      this.loadDistinctValues(filterRow, newCol);
    });

    this.filterRows.update((f) => [...f, filterRow]);
    if (defaultCol) {
      this.loadDistinctValues(filterRow, defaultCol);
    }
  }

  removeFilter(index: number): void {
    this.filterRows.update((f) => f.filter((_, i) => i !== index));
  }

  loadDistinctValues(filterRow: FilterRowControls, col: string): void {
    const datasetId = this.chartForm.controls.datasetId.value;
    if (!datasetId || !col) return;

    filterRow.loadingValues = true;
    const version = this.chartForm.controls.version.value || undefined;
    this.analyticsApi.getUniqueValues(datasetId, col, version).subscribe({
      next: (res) => {
        filterRow.distinctValues = res?.unique_values || [];
        filterRow.loadingValues = false;
      },
      error: () => {
        filterRow.loadingValues = false;
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Query Execution & Live Canvas
  // ---------------------------------------------------------------------------

  runQuery(): void {
    const datasetId = this.chartForm.controls.datasetId.value;
    if (!datasetId) {
      this.message.warning('Please select a dataset');
      return;
    }

    const dims = this.dimensionControl.value;
    const activeMetrics = this.metrics();

    if (dims.length === 0 && activeMetrics.length === 0) {
      this.message.warning('Please select at least one dimension or metric');
      return;
    }

    this.isQuerying.set(true);
    this.queryError.set(null);

    const filterPayload: FilterOption[] = this.filterRows()
      .filter((f) => f.column.value && f.value.value !== '' && f.value.value !== null && f.value.value !== undefined)
      .map((f) => ({
        column: f.column.value,
        operator: f.operator.value,
        value: f.value.value
      }));

    const metricPayload: ChartDataRequestMetric[] = activeMetrics.map((m) => {
      const col = m.column.value;
      const agg = m.aggregation.value || 'sum';
      const type = m.chart_type.value || 'bar';
      const isColUnique = activeMetrics.filter((other) => other.column.value === col).length === 1;
      const alias = isColUnique ? col : `${col}_${agg}`;

      return {
        column: col,
        value: col,
        name: alias,
        aggregation: agg,
        chart_type: type,
        label: `${agg}(${col})`
      };
    });

    const req: ChartDataRequest = {
      dataset_id: datasetId,
      columns: dims,
      metrics: metricPayload,
      filters: filterPayload.length > 0 ? filterPayload : undefined,
      version: this.chartForm.controls.version.value || undefined
    };

    this.analyticsApi.queryChartData(req).subscribe({
      next: (res) => {
        this.isQuerying.set(false);
        const hasData = res && res.data && res.data.length > 0 && res.data.some((d) => d.values && d.values.length > 0);
        this.chartDataResult.set(res);
        this.buildDataTable(res);

        if (!hasData) {
          this.chartOption.set(null);
          this.queryError.set('Query executed successfully, but returned no data records.');
        } else {
          this.queryError.set(null);
          this.renderEChartsOption(res);
          this.message.success('Chart query executed successfully');
        }
      },
      error: (err: HttpErrorResponse | any) => {
        this.isQuerying.set(false);
        const msg = this.formatQueryErrorMessage(err);
        this.queryError.set(msg);
        this.chartOption.set(null);
      }
    });
  }

  formatQueryErrorMessage(err: HttpErrorResponse | any): string {
    if (!err) return 'Failed to query chart data';
    if (err.status === 401) {
      return 'Authentication required to execute chart query.';
    }
    if (err.status === 403) {
      return 'Access denied: You do not have permission to query this dataset.';
    }
    if (err.status === 404) {
      const serverMsg = typeof err.error?.message === 'string' ? err.error.message : '';
      return serverMsg || 'Dataset or Parquet file not found on server.';
    }
    if (err.status >= 500) {
      const serverMsg = typeof err.error?.message === 'string' ? err.error.message : '';
      return serverMsg
        ? `Backend query execution failed: ${serverMsg}`
        : `Backend error (HTTP ${err.status}): Query execution failed in DuckDB engine.`;
    }
    if (err.status === 0) {
      return 'Network connection error: Unable to reach the analytics query endpoint.';
    }
    if (err.error?.message && typeof err.error.message === 'string') {
      return err.error.message;
    }
    return err.message || 'Failed to query chart data';
  }

  private renderEChartsOption(data: ChartDataResponse): void {
    const metricTypes = this.metrics().map((m) => m.chart_type.value);
    const formVals = this.chartForm.getRawValue();

    const option = mapChartDataToEChartsOption(data, metricTypes, {
      title: formVals.title || formVals.name,
      subtitle: formVals.subtitle,
      stacked: formVals.stacked,
      legendPosition: formVals.legendPosition,
      xAxisName: formVals.xAxisName,
      yAxisName: formVals.yAxisName
    });

    this.chartOption.set(option);
  }

  private buildDataTable(res: ChartDataResponse): void {
    if (!res || !res.labels || !res.data) {
      this.tableHeaders.set([]);
      this.tableRows.set([]);
      return;
    }

    const labelHeaders = res.labels.map((l) => l.column_name);
    const metricHeaders = res.data.map((d) => d.column_name);
    this.tableHeaders.set([...labelHeaders, ...metricHeaders]);

    const rowCount = res.labels[0]?.values?.length || res.data[0]?.values?.length || 0;
    const rows: Record<string, any>[] = [];

    for (let i = 0; i < rowCount; i++) {
      const rowObj: Record<string, any> = {};
      res.labels.forEach((l) => {
        rowObj[l.column_name] = l.values[i];
      });
      res.data.forEach((d) => {
        rowObj[d.column_name] = d.values[i];
      });
      rows.push(rowObj);
    }

    this.tableRows.set(rows);
  }

  // ---------------------------------------------------------------------------
  // Save Chart Action
  // ---------------------------------------------------------------------------

  async saveChart(): Promise<void> {
    if (this.chartForm.invalid) {
      this.message.warning('Please complete the chart name and dataset selection.');
      return;
    }

    this.isSaving.set(true);
    let thumbnailBlob: Blob | null = null;
    const card = this.chartCard();
    if (card) {
      try {
        thumbnailBlob = await card.exportPngBlob();
      } catch {
        // Continue even if thumbnail export fails
      }
    }

    const formVals = this.chartForm.getRawValue();
    const primaryType = this.metrics()[0]?.chart_type.value || 'bar';

    const savedMetrics: ChartMetric[] = this.metrics().map((m) => {
      const col = m.column.value;
      const agg = m.aggregation.value || 'sum';
      const type = m.chart_type.value || 'bar';
      const isColUnique = this.metrics().filter((other) => other.column.value === col).length === 1;
      const name = isColUnique ? col : `${col}_${agg}`;
      return {
        column: col,
        value: col,
        name: name,
        aggregation: agg,
        chart_type: type,
        label: `${agg}(${col})`
      };
    });

    const savedChartPayload: SavedChart = {
      id: this.editingChartId() ?? undefined,
      name: formVals.name,
      dataset_id: formVals.datasetId!,
      dimensions: this.dimensionControl.value,
      metrics: savedMetrics,
      data: (this.chartDataResult()?.data as Record<string, unknown>[]) || [],
      filters: this.filterRows()
        .filter((f) => f.column.value && f.value.value !== '' && f.value.value !== null)
        .map((f) => ({
          column: f.column.value,
          operator: f.operator.value,
          value: f.value.value
        })),
      options: {
        title: formVals.title,
        subtitle: formVals.subtitle,
        legendPosition: formVals.legendPosition,
        stacked: formVals.stacked,
        xAxisName: formVals.xAxisName,
        yAxisName: formVals.yAxisName,
        version: formVals.version
      },
      chart_type: primaryType,
      is_public: formVals.isPublic
    };

    const save$ = this.editingChartId()
      ? this.analyticsApi.updateChart(this.editingChartId()!, savedChartPayload, thumbnailBlob || undefined)
      : this.analyticsApi.createChart(savedChartPayload, thumbnailBlob || undefined);

    save$.subscribe({
      next: (saved) => {
        this.isSaving.set(false);
        this.message.success('Chart saved successfully!');
        this.router.navigate(['/analytics/charts']);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.message.error(err?.error?.message || 'Failed to save chart');
      }
    });
  }

  private loadChartForEditing(id: number): void {
    this.analyticsApi.getChartById(id).subscribe({
      next: (chart) => {
        this.chartForm.patchValue({
          name: chart.name,
          datasetId: chart.dataset_id,
          version: (chart.options?.['version'] as string) || '',
          title: (chart.options?.['title'] as string) || chart.name,
          subtitle: (chart.options?.['subtitle'] as string) || '',
          legendPosition: (chart.options?.['legendPosition'] as any) || 'bottom',
          stacked: Boolean(chart.options?.['stacked']),
          xAxisName: (chart.options?.['xAxisName'] as string) || '',
          yAxisName: (chart.options?.['yAxisName'] as string) || '',
          isPublic: Boolean(chart.is_public)
        });

        if (chart.dataset_id) {
          this.onDatasetChange(chart.dataset_id);
        }

        if (chart.dimensions) {
          this.dimensionControl.setValue(chart.dimensions);
        }

        if (chart.metrics && chart.metrics.length > 0) {
          this.metrics.set(
            chart.metrics.map((m) => ({
              column: new FormControl(m.column || m.value || '', { nonNullable: true }),
              aggregation: new FormControl(m.aggregation || 'sum', { nonNullable: true }),
              chart_type: new FormControl(m.chart_type || 'bar', { nonNullable: true })
            }))
          );
        }

        if (chart.filters && chart.filters.length > 0) {
          chart.filters.forEach((f) => {
            this.addFilter(f.column, f.operator, f.value);
          });
        }

        // Auto-run query on load
        this.runQuery();
      },
      error: (err) => {
        this.message.error(err?.error?.message || 'Failed to load chart for editing');
        this.backToCatalog();
      }
    });
  }

  private resetBuilderForm(): void {
    this.chartForm.reset({
      name: '',
      datasetId: null,
      version: '',
      title: '',
      subtitle: '',
      legendPosition: 'bottom',
      stacked: false,
      xAxisName: '',
      yAxisName: '',
      isPublic: false
    });
    this.dimensionControl.setValue([]);
    this.metrics.set([]);
    this.filterRows.set([]);
    this.chartDataResult.set(null);
    this.chartOption.set(null);
    this.queryError.set(null);
    this.schemaError.set(null);
    this.tableHeaders.set([]);
    this.tableRows.set([]);
  }
}
