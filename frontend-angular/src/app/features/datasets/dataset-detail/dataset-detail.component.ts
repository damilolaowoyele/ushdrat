import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  DatasetDetailResponse,
  DatasetFilterCondition,
  DatasetFilterOp,
  ShareItem,
  ShareResponse,
  UploadStagingResponse
} from '../../../core/api/models';

export interface FilterRowControls {
  field: FormControl<string>;
  op: FormControl<DatasetFilterOp>;
  value: FormControl<string>;
}

@Component({
  selector: 'app-dataset-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzTabsModule,
    NzTableModule,
    NzSelectModule,
    NzInputModule,
    NzSwitchModule,
    NzModalModule,
    NzSkeletonModule,
    NzAlertModule,
    NzEmptyModule,
  ],
  templateUrl: './dataset-detail.component.html',
  styleUrl: './dataset-detail.component.css',
})
export class DatasetDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly datasetApi = inject(DatasetApiService);

  // Core Dataset State Signals
  readonly slug = signal<string>('');
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly dataset = signal<DatasetDetailResponse | null>(null);
  readonly selectedVersion = signal<string | null>(null);

  // Reactive Form Controls
  readonly versionControl = new FormControl<string | null>(null);
  readonly shuffleControl = new FormControl<boolean>(false, { nonNullable: true });
  readonly pageSizeControl = new FormControl<number>(20, { nonNullable: true });

  get pageSize(): number {
    return this.pageSizeControl.value;
  }
  set pageSize(val: number) {
    this.pageSizeControl.setValue(val);
  }

  // Tab 1: Data Explorer Grid State
  readonly gridLoading = signal<boolean>(false);
  readonly gridError = signal<string | null>(null);
  readonly gridData = signal<Record<string, unknown>[]>([]);
  readonly gridColumns = signal<string[]>([]);
  readonly totalRows = signal<number>(0);
  pageIndex = 1;
  readonly activeFilterRows = signal<FilterRowControls[]>([]);
  readonly availableFilterOps: DatasetFilterOp[] = ['=', '>', '<', '>=', '<=', '!=', 'LIKE', 'IN'];

  get activeFilters(): FilterRowControls[] {
    return this.activeFilterRows();
  }

  // Upload New Version Modal State
  isVersionModalVisible = false;
  versionModalLoading = false;
  stagingFile: File | null = null;
  stagedResult: UploadStagingResponse | null = null;
  readonly newVersionCodeControl = new FormControl<string>('', { nonNullable: true });

  // Share Dataset Modal State
  isShareModalVisible = false;
  shareModalLoading = false;
  shareData = signal<ShareResponse | null>(null);
  readonly shareTargetUserIdControl = new FormControl<number | null>(null);
  readonly shareTargetTeamIdControl = new FormControl<number | null>(null);
  readonly shareRoleControl = new FormControl<number>(1, { nonNullable: true });

  ngOnInit(): void {
    this.versionControl.valueChanges.subscribe((v) => {
      if (v && v !== this.selectedVersion()) {
        this.onVersionChange(v);
      }
    });

    this.shuffleControl.valueChanges.subscribe(() => {
      this.applyFilters();
    });

    this.pageSizeControl.valueChanges.subscribe((size) => {
      this.onPageSizeChange(size);
    });

    const slugParam = this.route.snapshot.paramMap.get('slug');
    if (slugParam) {
      this.slug.set(slugParam);
      this.loadDatasetDetail();
    } else {
      this.error.set('No dataset slug provided in URL path.');
      this.loading.set(false);
    }
  }

  loadDatasetDetail(): void {
    this.loading.set(true);
    this.error.set(null);

    const version = this.selectedVersion() || undefined;
    this.datasetApi.getDatasetDetail(this.slug(), version).subscribe({
      next: (detail) => {
        this.dataset.set(detail);
        if (!this.selectedVersion() && detail.version) {
          this.selectedVersion.set(detail.version);
          this.versionControl.setValue(detail.version, { emitEvent: false });
        } else if (this.selectedVersion()) {
          this.versionControl.setValue(this.selectedVersion(), { emitEvent: false });
        }
        this.loading.set(false);
        this.loadDataExplorerPage();
      },
      error: (err) => {
        this.error.set(this.formatHttpError(err, 'Unable to retrieve dataset details.'));
        this.loading.set(false);
      },
    });
  }

  onVersionChange(newVersion: string): void {
    this.selectedVersion.set(newVersion);
    this.versionControl.setValue(newVersion, { emitEvent: false });
    this.loadDatasetDetail();
  }

  // ---------------------------------------------------------------------------
  // Data Explorer Grid
  // ---------------------------------------------------------------------------

  loadDataExplorerPage(): void {
    const currentSlug = this.slug();
    if (!currentSlug) return;

    this.gridLoading.set(true);
    this.gridError.set(null);

    const filterConditions: DatasetFilterCondition[] = this.activeFilterRows()
      .filter((f) => f.field.value && f.value.value.trim() !== '')
      .map((f) => ({
        field: f.field.value,
        op: f.op.value,
        value: f.value.value.trim(),
      }));

    this.datasetApi
      .getDataPage(currentSlug, {
        version: this.selectedVersion() || undefined,
        page: this.pageIndex,
        page_size: this.pageSizeControl.value,
        shuffle: this.shuffleControl.value ? 'true' : 'false',
        filters: filterConditions.length > 0 ? filterConditions : undefined,
      })
      .subscribe({
        next: (res) => {
          this.gridError.set(null);
          const rows = res.data || [];
          this.gridData.set(rows);
          const total = Math.max(res.total_records ?? 0, res.rows ?? 0, rows.length);
          this.totalRows.set(total);

          if (res.columns && res.columns.length > 0) {
            this.gridColumns.set(res.columns);
          } else if (rows.length > 0) {
            this.gridColumns.set(Object.keys(rows[0]));
          } else if (this.dataset()?.columns) {
            this.gridColumns.set(this.dataset()!.columns.map((c) => c.name));
          }
          this.gridLoading.set(false);
        },
        error: (err) => {
          this.gridLoading.set(false);
          this.gridData.set([]);
          this.gridError.set(this.formatHttpError(err, 'Failed to retrieve data preview records.'));
        },
      });
  }

  formatHttpError(err: any, fallbackMessage: string): string {
    if (!err) {
      return fallbackMessage;
    }

    const rawMsg = err?.error?.message;
    const hasCleanApiMessage =
      typeof rawMsg === 'string' &&
      rawMsg.trim().length > 0 &&
      !rawMsg.trim().startsWith('<') &&
      !rawMsg.trim().toLowerCase().includes('<!doctype') &&
      !rawMsg.trim().toLowerCase().includes('<html');

    if (hasCleanApiMessage) {
      return rawMsg.trim();
    }

    const status = err.status;

    if (status === 0 || err.name === 'TimeoutError') {
      return 'Network error: Unable to reach the server. Please check your network connection.';
    }

    if (status === 401) {
      return 'Authentication required. Please sign in to access this dataset.';
    }

    if (status === 403) {
      return 'Access denied. You do not have permission to access this dataset.';
    }

    if (status === 404) {
      return 'Dataset not found. The requested dataset does not exist or may have been removed.';
    }

    if (status >= 500 && status < 600) {
      return `Server error (${status}): The server encountered an internal error while processing the request.`;
    }

    return fallbackMessage;
  }

  addFilterRow(): void {
    const firstCol = this.dataset()?.columns?.[0]?.name || '';
    this.activeFilterRows.update((rows) => [
      ...rows,
      {
        field: new FormControl<string>(firstCol, { nonNullable: true }),
        op: new FormControl<DatasetFilterOp>('=', { nonNullable: true }),
        value: new FormControl<string>('', { nonNullable: true }),
      },
    ]);
  }

  removeFilterRow(index: number): void {
    this.activeFilterRows.update((rows) => {
      const next = [...rows];
      next.splice(index, 1);
      return next;
    });
    this.applyFilters();
  }

  applyFilters(): void {
    this.pageIndex = 1;
    this.loadDataExplorerPage();
  }

  clearFilters(): void {
    this.activeFilterRows.set([]);
    this.pageIndex = 1;
    this.loadDataExplorerPage();
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadDataExplorerPage();
  }

  onPageSizeChange(size: number): void {
    this.pageSizeControl.setValue(size, { emitEvent: false });
    this.pageIndex = 1;
    this.loadDataExplorerPage();
  }

  // ---------------------------------------------------------------------------
  // Upload New Version Modal
  // ---------------------------------------------------------------------------

  openUploadVersionModal(): void {
    this.stagingFile = null;
    this.stagedResult = null;
    const currentCount = this.dataset()?.versions?.length || 1;
    this.newVersionCodeControl.setValue(`v${currentCount + 1}`);
    this.isVersionModalVisible = true;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.stagingFile = input.files[0];
      this.versionModalLoading = true;
      this.datasetApi.uploadStagingFile(this.stagingFile).subscribe({
        next: (res) => {
          this.stagedResult = res;
          this.versionModalLoading = false;
        },
        error: () => {
          this.versionModalLoading = false;
        },
      });
    }
  }

  submitNewVersion(): void {
    const ds = this.dataset();
    if (!ds || !this.stagedResult) return;

    this.versionModalLoading = true;
    this.datasetApi
      .createDatasetVersion({
        dataset_id: ds.id,
        filename: this.stagedResult.file_path,
        version_code: this.newVersionCodeControl.value.trim() || undefined,
        rows: this.stagedResult.rows,
        columns: this.stagedResult.file_schema.map((s) => ({
          name: s.name,
          data_type: s.data_type,
          description: s.description,
        })),
      })
      .subscribe({
        next: (res) => {
          this.versionModalLoading = false;
          this.isVersionModalVisible = false;
          this.selectedVersion.set(res.version_code);
          this.versionControl.setValue(res.version_code, { emitEvent: false });
          this.loadDatasetDetail();
        },
        error: () => {
          this.versionModalLoading = false;
        },
      });
  }

  // ---------------------------------------------------------------------------
  // Share Dataset Modal
  // ---------------------------------------------------------------------------

  openShareModal(): void {
    const dsId = this.dataset()?.id;
    if (!dsId) return;

    this.shareModalLoading = true;
    this.isShareModalVisible = true;
    this.datasetApi.getShares(dsId, 'dataset').subscribe({
      next: (shares) => {
        this.shareData.set(shares);
        this.shareModalLoading = false;
      },
      error: () => {
        this.shareModalLoading = false;
      },
    });
  }

  submitShare(): void {
    const dsId = this.dataset()?.id;
    if (!dsId) return;

    const userShares: ShareItem[] = [];
    const targetUserId = this.shareTargetUserIdControl.value;
    const role = this.shareRoleControl.value;
    if (targetUserId) {
      userShares.push({
        user_id: targetUserId,
        item_id: dsId,
        item_type: 'dataset',
        role: role,
      });
    }

    const teamShares: ShareItem[] = [];
    const targetTeamId = this.shareTargetTeamIdControl.value;
    if (targetTeamId) {
      teamShares.push({
        team_id: targetTeamId,
        item_id: dsId,
        item_type: 'dataset',
        role: role,
      });
    }

    this.shareModalLoading = true;
    this.datasetApi
      .saveShares({
        shared_with_users: userShares,
        shared_with_teams: teamShares,
      })
      .subscribe({
        next: () => {
          this.shareModalLoading = false;
          this.isShareModalVisible = false;
          this.shareTargetUserIdControl.setValue(null);
          this.shareTargetTeamIdControl.setValue(null);
        },
        error: () => {
          this.shareModalLoading = false;
        },
      });
  }
}
