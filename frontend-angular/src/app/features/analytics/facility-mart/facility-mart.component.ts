import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTreeModule, NzTreeNodeOptions } from 'ng-zorro-antd/tree';
import { OrganisationUnitNode } from '../../../core/api/models';
import { AnalyticsApiService } from '../../../core/services/analytics-api-service/analytics-api.service';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';

@Component({
  selector: 'app-facility-mart',
  imports: [
    NzBadgeModule,
    NzCardModule,
    NzIconModule,
    NzInputModule,
    NzTagModule,
    NzButtonModule,
    NzTableModule,
    NzDrawerModule,
    NzTreeModule,
    NzEmptyModule,
    NzSpinModule,
    NzPopconfirmModule,
  ],
  templateUrl: './facility-mart.component.html',
  styleUrl: './facility-mart.component.css',
})
export class FacilityMartComponent implements OnInit {
  private readonly analyticsApi = inject(AnalyticsApiService);
  private readonly dhisApi = inject(DhisApiService);
  private readonly message = inject(NzMessageService);

  readonly loading = signal<boolean>(false);
  readonly rebuilding = signal<boolean>(false);
  readonly tableData = signal<Record<string, unknown>[]>([]);
  readonly total = signal<number>(0);
  readonly pageIndex = signal<number>(1);
  readonly pageSize = signal<number>(20);

  // Search & Filtering
  readonly searchQuery = signal<string>('');

  // Org Unit Drawer
  readonly drawerVisible = signal<boolean>(false);
  readonly loadingOrgUnits = signal<boolean>(false);
  readonly orgUnitNodes = signal<NzTreeNodeOptions[]>([]);
  readonly orgUnitSearch = signal<string>('');

  readonly drawerWidth = computed(() => {
    if (typeof window === 'undefined') return 'min(520px, 100vw)';
    return window.innerWidth < 640 ? '100vw' : 'min(520px, 100vw)';
  });

  readonly standardColumns = [
    'facility_id',
    'facility_name',
    'Ward',
    'LGA',
    'State',
    'period',
  ];

  readonly dynamicMetricColumns = computed(() => {
    const data = this.tableData();
    if (!data || data.length === 0) return [];
    const firstRow = data[0];
    const stdSet = new Set(this.standardColumns);
    return Object.keys(firstRow).filter((k) => !stdSet.has(k));
  });

  readonly filteredTableData = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const data = this.tableData();
    if (!query) return data;
    return data.filter((row) =>
      Object.values(row).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(query)
      )
    );
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.analyticsApi
      .getDataSetCreatorData(this.pageIndex(), this.pageSize())
      .subscribe({
        next: (res) => {
          this.tableData.set(res?.data || []);
          this.total.set(res?.total || 0);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.message.error('Failed to load facility analytics mart records.');
        },
      });
  }

  onPageIndexChange(page: number): void {
    this.pageIndex.set(page);
    this.loadData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.pageIndex.set(1);
    this.loadData();
  }

  rebuildMart(): void {
    this.rebuilding.set(true);
    this.analyticsApi.generateDataSetCreatorData().subscribe({
      next: () => {
        this.rebuilding.set(false);
        this.message.success(
          'DuckDB pivot job completed. Parquet mart rebuilt.'
        );
        this.loadData();
      },
      error: () => {
        this.rebuilding.set(false);
        this.message.error(
          'Failed to trigger Full Analytics Dataset regeneration.'
        );
      },
    });
  }

  openOrgUnitDrawer(): void {
    this.drawerVisible.set(true);
    if (this.orgUnitNodes().length === 0) {
      this.loadOrgUnits();
    }
  }

  closeOrgUnitDrawer(): void {
    this.drawerVisible.set(false);
  }

  loadOrgUnits(): void {
    this.loadingOrgUnits.set(true);
    this.dhisApi.getOrganisationUnits().subscribe({
      next: (res) => {
        const items = Array.isArray(res)
          ? res
          : res.items ||
            ((res as unknown as { data?: OrganisationUnitNode[] }).data ?? []);
        this.orgUnitNodes.set(this.buildTreeNodes(items));
        this.loadingOrgUnits.set(false);
      },
      error: () => {
        this.loadingOrgUnits.set(false);
        this.message.error('Failed to load organisation units.');
      },
    });
  }

  private buildTreeNodes(nodes: OrganisationUnitNode[]): NzTreeNodeOptions[] {
    return nodes.map((node) => ({
      title: `${node.name} (L${node.level || 1})`,
      key: String(node.id),
      isLeaf: !node.children || node.children.length === 0,
      expanded: (node.level ?? 1) <= 2,
      children: node.children ? this.buildTreeNodes(node.children) : [],
    }));
  }

  formatCellValue(value: unknown): string {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'number') {
      return Number.isInteger(value)
        ? value.toLocaleString()
        : value.toFixed(2);
    }
    return String(value);
  }
}
