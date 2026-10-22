import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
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

interface ActiveFilterRow {
  field: string;
  op: DatasetFilterOp;
  value: string;
}

@Component({
  selector: 'app-dataset-detail',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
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

  // Tab 1: Data Explorer Grid State
  readonly gridLoading = signal<boolean>(false);
  readonly gridData = signal<Record<string, unknown>[]>([]);
  readonly gridColumns = signal<string[]>([]);
  readonly totalRows = signal<number>(0);
  pageIndex = 1;
  pageSize = 20;
  shuffle = false;
  activeFilters: ActiveFilterRow[] = [];
  readonly availableFilterOps: DatasetFilterOp[] = ['=', '>', '<', '>=', '<=', '!=', 'LIKE', 'IN'];

  // Upload New Version Modal State
  isVersionModalVisible = false;
  versionModalLoading = false;
  stagingFile: File | null = null;
  stagedResult: UploadStagingResponse | null = null;
  newVersionCode = '';

  // Share Dataset Modal State
  isShareModalVisible = false;
  shareModalLoading = false;
  shareData = signal<ShareResponse | null>(null);
  shareTargetUserId: number | null = null;
  shareTargetTeamId: number | null = null;
  shareRole = 1; // 1 = viewer, 2 = editor

  ngOnInit(): void {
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
        }
        this.loading.set(false);
        this.loadDataExplorerPage();
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Unable to retrieve dataset details.');
        this.loading.set(false);
      },
    });
  }

  onVersionChange(newVersion: string): void {
    this.selectedVersion.set(newVersion);
    this.loadDatasetDetail();
  }

  // ---------------------------------------------------------------------------
  // Data Explorer Grid
  // ---------------------------------------------------------------------------

  loadDataExplorerPage(): void {
    const currentSlug = this.slug();
    if (!currentSlug) return;

    this.gridLoading.set(true);

    const filterConditions: DatasetFilterCondition[] = this.activeFilters
      .filter((f) => f.field && f.value !== undefined && f.value !== '')
      .map((f) => ({
        field: f.field,
        op: f.op,
        value: f.value,
      }));

    this.datasetApi
      .getDataPage(currentSlug, {
        version: this.selectedVersion() || undefined,
        page: this.pageIndex,
        page_size: this.pageSize,
        shuffle: this.shuffle,
        filters: filterConditions.length > 0 ? filterConditions : undefined,
      })
      .subscribe({
        next: (res) => {
          const rows = res.data || [];
          this.gridData.set(rows);
          this.totalRows.set(res.rows || rows.length);

          // Extract column headers dynamically if not provided
          if (res.columns && res.columns.length > 0) {
            this.gridColumns.set(res.columns);
          } else if (rows.length > 0) {
            this.gridColumns.set(Object.keys(rows[0]));
          } else if (this.dataset()?.columns) {
            this.gridColumns.set(this.dataset()!.columns.map((c) => c.name));
          }
          this.gridLoading.set(false);
        },
        error: () => {
          this.gridLoading.set(false);
        },
      });
  }

  addFilterRow(): void {
    const firstCol = this.dataset()?.columns?.[0]?.name || '';
    this.activeFilters.push({
      field: firstCol,
      op: '=',
      value: '',
    });
  }

  removeFilterRow(index: number): void {
    this.activeFilters.splice(index, 1);
    this.applyFilters();
  }

  applyFilters(): void {
    this.pageIndex = 1;
    this.loadDataExplorerPage();
  }

  clearFilters(): void {
    this.activeFilters = [];
    this.pageIndex = 1;
    this.loadDataExplorerPage();
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadDataExplorerPage();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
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
    this.newVersionCode = `v${currentCount + 1}`;
    this.isVersionModalVisible = true;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.stagingFile = input.files[0];
      this.uploadStagedVersionFile();
    }
  }

  uploadStagedVersionFile(): void {
    if (!this.stagingFile) return;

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

  submitNewVersion(): void {
    if (!this.stagedResult || !this.dataset()?.id) return;

    this.versionModalLoading = true;
    this.datasetApi
      .createDatasetVersion({
        dataset_id: this.dataset()!.id,
        filename: this.stagedResult.file_path,
        version_code: this.newVersionCode || undefined,
        rows: this.stagedResult.rows,
        columns: this.stagedResult.file_schema,
      })
      .subscribe({
        next: (res) => {
          this.versionModalLoading = false;
          this.isVersionModalVisible = false;
          this.selectedVersion.set(res.version_code);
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
    if (this.shareTargetUserId) {
      userShares.push({
        user_id: this.shareTargetUserId,
        item_id: dsId,
        item_type: 'dataset',
        role: this.shareRole,
      });
    }

    const teamShares: ShareItem[] = [];
    if (this.shareTargetTeamId) {
      teamShares.push({
        team_id: this.shareTargetTeamId,
        item_id: dsId,
        item_type: 'dataset',
        role: this.shareRole,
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
          this.shareTargetUserId = null;
          this.shareTargetTeamId = null;
        },
        error: () => {
          this.shareModalLoading = false;
        },
      });
  }
}
