import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EChartsOption } from 'echarts';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { ChartDataRequestMetric, Dashboard, SavedChart } from '../../../core/api/models';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { EchartsCardComponent } from '../../../shared/echarts-card/echarts-card.component';
import { mapChartDataToEChartsOption } from '../../../shared/echarts-mapper/echarts-mapper.util';

export interface DashboardWidgetState {
  chart: SavedChart;
  loading: boolean;
  error: string | null;
  option: EChartsOption | null;
  colSpan: number;
}

@Component({
  selector: 'app-dashboards',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzInputModule,
    NzModalModule,
    NzSelectModule,
    NzEmptyModule,
    NzSpinModule,
    NzPopconfirmModule,
    NzTooltipModule,
    EchartsCardComponent,
  ],
  templateUrl: './dashboards.component.html',
  styleUrl: './dashboards.component.css',
})
export class DashboardsComponent implements OnInit {
  private readonly analyticsApi = inject(AnalyticsApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly message = inject(NzMessageService);

  readonly mode = signal<'list' | 'detail'>('list');
  readonly isEditMode = signal<boolean>(false);
  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);

  // List mode state
  readonly dashboards = signal<Dashboard[]>([]);

  // Detail mode state
  readonly currentDashboard = signal<Dashboard | null>(null);
  readonly dashboardWidgets = signal<DashboardWidgetState[]>([]);
  readonly availableCharts = signal<SavedChart[]>([]);

  // Modals & form controls
  readonly createModalVisible = signal<boolean>(false);
  readonly addChartModalVisible = signal<boolean>(false);

  readonly newTitleControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  readonly newDescriptionControl = new FormControl<string>('', {
    nonNullable: true,
  });
  readonly selectedChartIdToAdd = new FormControl<number | null>(null, {
    validators: [Validators.required],
  });

  readonly totalChartsCount = computed(() => this.dashboardWidgets().length);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      if (idParam) {
        const id = parseInt(idParam, 10);
        if (!isNaN(id)) {
          this.mode.set('detail');
          this.loadDashboardDetail(id);
          return;
        }
      }
      this.mode.set('list');
      this.loadDashboards();
    });
  }

  // ---------------------------------------------------------------------------
  // List Mode
  // ---------------------------------------------------------------------------

  loadDashboards(): void {
    this.loading.set(true);
    this.analyticsApi.getDashboards().subscribe({
      next: (res) => {
        const items: Dashboard[] = Array.isArray(res)
          ? res
          : res.items || ((res as unknown as { data?: Dashboard[] }).data ?? []);
        this.dashboards.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.message.error('Failed to load dashboards.');
        this.loading.set(false);
      },
    });
  }

  openCreateModal(): void {
    this.newTitleControl.reset('');
    this.newDescriptionControl.reset('');
    this.createModalVisible.set(true);
  }

  closeCreateModal(): void {
    this.createModalVisible.set(false);
  }

  submitCreateDashboard(): void {
    if (this.newTitleControl.invalid) {
      this.newTitleControl.markAsTouched();
      return;
    }

    const payload: Dashboard = {
      title: this.newTitleControl.value.trim(),
      charts: [],
      extra: {
        description: this.newDescriptionControl.value.trim(),
      },
    };

    this.saving.set(true);
    this.analyticsApi.createDashboard(payload).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.createModalVisible.set(false);
        this.message.success('Dashboard created successfully.');
        if (created.id) {
          this.router.navigate(['/analytics/dashboards', created.id]);
        } else {
          this.loadDashboards();
        }
      },
      error: () => {
        this.saving.set(false);
        this.message.error('Failed to create dashboard.');
      },
    });
  }

  deleteDashboard(id: number): void {
    this.analyticsApi.deleteDashboard(id).subscribe({
      next: () => {
        this.message.success('Dashboard deleted.');
        this.dashboards.update((list) => list.filter((d) => d.id !== id));
      },
      error: () => {
        this.message.error('Failed to delete dashboard.');
      },
    });
  }

  // ---------------------------------------------------------------------------
  // Detail / Viewer / Editor Mode
  // ---------------------------------------------------------------------------

  loadDashboardDetail(id: number): void {
    this.loading.set(true);

    // Concurrently load dashboard and available charts for picking
    this.analyticsApi.getCharts().subscribe({
      next: (chartRes) => {
        const charts: SavedChart[] = Array.isArray(chartRes)
          ? chartRes
          : chartRes.items || ((chartRes as unknown as { data?: SavedChart[] }).data ?? []);
        this.availableCharts.set(charts);
      },
    });

    this.analyticsApi.getDashboardById(id).subscribe({
      next: (dashboard) => {
        this.currentDashboard.set(dashboard);
        this.initializeWidgets(dashboard);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.error('Failed to load dashboard.');
      },
    });
  }

  private initializeWidgets(dashboard: Dashboard): void {
    const rawCharts = dashboard.charts || [];
    const extraColSpans: Record<string, number> =
      (dashboard.extra?.['colSpans'] as Record<string, number>) || {};

    const widgets: DashboardWidgetState[] = rawCharts
      .map((c: unknown): DashboardWidgetState | null => {
        const chartObj = c as SavedChart;
        if (!chartObj || !chartObj.id) return null;
        const colSpan =
          chartObj.id && extraColSpans[String(chartObj.id)]
            ? extraColSpans[String(chartObj.id)]
            : 1;

        return {
          chart: chartObj,
          loading: false,
          error: null,
          option: null,
          colSpan,
        };
      })
      .filter((w): w is DashboardWidgetState => w !== null);

    this.dashboardWidgets.set(widgets);

    // Fetch live data for each widget
    widgets.forEach((widget) => this.refreshWidget(widget));
  }

  refreshWidget(widget: DashboardWidgetState): void {
    const chart = widget.chart;
    if (!chart || !chart.dataset_id) {
      return;
    }

    widget.loading = true;
    widget.error = null;

    const requestMetrics: ChartDataRequestMetric[] = (chart.metrics || []).map((m, idx) => ({
      column: m.column || m.value || '',
      value: m.value || m.column || '',
      name: m.name || m.column || `metric_${idx + 1}`,
      aggregation: m.aggregation || 'sum',
      chart_type: m.chart_type || 'bar',
      label: m.label || `${m.aggregation || 'sum'}(${m.column || m.value || ''})`
    }));

    this.analyticsApi
      .queryChartData({
        dataset_id: chart.dataset_id,
        columns: chart.dimensions || [],
        metrics: requestMetrics,
        filters: chart.filters || [],
      })
      .subscribe({
        next: (res) => {
          widget.loading = false;
          widget.option = mapChartDataToEChartsOption(
            res,
            [chart.chart_type || 'bar'],
            chart.options
          );
        },
        error: (err) => {
          widget.loading = false;
          widget.error =
            err?.error?.message ||
            'Unable to execute query for this chart widget.';
        },
      });
  }

  refreshAllWidgets(): void {
    this.dashboardWidgets().forEach((widget) => this.refreshWidget(widget));
  }

  toggleEditMode(): void {
    this.isEditMode.update((v) => !v);
  }

  openAddChartModal(): void {
    this.selectedChartIdToAdd.reset(null);
    this.addChartModalVisible.set(true);
  }

  closeAddChartModal(): void {
    this.addChartModalVisible.set(false);
  }

  submitAddChart(): void {
    const chartId = this.selectedChartIdToAdd.value;
    if (!chartId) return;

    const chart = this.availableCharts().find((c) => c.id === chartId);
    if (!chart) {
      this.message.warning('Selected chart not found.');
      return;
    }

    const alreadyAdded = this.dashboardWidgets().some(
      (w) => w.chart.id === chartId
    );
    if (alreadyAdded) {
      this.message.warning('This chart is already in the dashboard.');
      return;
    }

    const newWidget: DashboardWidgetState = {
      chart,
      loading: false,
      error: null,
      option: null,
      colSpan: 1,
    };

    this.dashboardWidgets.update((list) => [...list, newWidget]);
    this.refreshWidget(newWidget);
    this.addChartModalVisible.set(false);
    this.message.success(`Added "${chart.name}" to dashboard.`);
  }

  removeWidget(chartId: number | undefined): void {
    if (!chartId) return;
    this.dashboardWidgets.update((list) =>
      list.filter((w) => w.chart.id !== chartId)
    );
  }

  changeWidgetColSpan(widget: DashboardWidgetState, span: number): void {
    widget.colSpan = span;
    this.dashboardWidgets.update((list) => [...list]);
  }

  saveDashboardChanges(): void {
    const current = this.currentDashboard();
    if (!current || !current.id) return;

    const colSpans: Record<string, number> = {};
    const charts: SavedChart[] = [];

    for (const widget of this.dashboardWidgets()) {
      if (widget.chart.id) {
        colSpans[String(widget.chart.id)] = widget.colSpan;
        charts.push(widget.chart);
      }
    }

    const updatedPayload: Dashboard = {
      ...current,
      charts,
      extra: {
        ...(current.extra || {}),
        colSpans,
      },
    };

    this.saving.set(true);
    this.analyticsApi.updateDashboard(current.id, updatedPayload).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.currentDashboard.set(res);
        this.isEditMode.set(false);
        this.message.success('Dashboard layout saved successfully.');
      },
      error: () => {
        this.saving.set(false);
        this.message.error('Failed to save dashboard layout.');
      },
    });
  }

  getDashboardDescription(dashboard: Dashboard | null): string {
    if (!dashboard || !dashboard.extra) return '';
    return (dashboard.extra['description'] as string) || '';
  }
}
