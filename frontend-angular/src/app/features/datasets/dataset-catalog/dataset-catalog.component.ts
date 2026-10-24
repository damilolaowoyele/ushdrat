import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTreeModule, NzFormatEmitEvent, NzTreeNodeOptions } from 'ng-zorro-antd/tree';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import { Category, Dataset, FolderTreeNode } from '../../../core/api/models';

@Component({
  selector: 'app-dataset-catalog',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzTreeModule,
    NzTableModule,
    NzModalModule,
    NzSkeletonModule,
    NzEmptyModule,
    NzAlertModule,
    NzPaginationModule,
  ],
  templateUrl: './dataset-catalog.component.html',
  styleUrl: './dataset-catalog.component.css',
})
export class DatasetCatalogComponent implements OnInit {
  private readonly datasetApi = inject(DatasetApiService);

  // Signals
  readonly loading = signal<boolean>(true);
  readonly treeLoading = signal<boolean>(true);
  readonly datasets = signal<Dataset[]>([]);
  readonly totalDatasets = signal<number>(0);
  readonly categories = signal<Category[]>([]);
  readonly folderTreeNodes = signal<NzTreeNodeOptions[]>([]);
  readonly error = signal<string | null>(null);

  // Form Controls for Filters
  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly categoryControl = new FormControl<number | null>(null);
  readonly visibilityControl = new FormControl<string | null>(null);
  readonly viewMode = signal<'table' | 'grid'>('table');
  currentPage = 1;
  pageSize = 12;

  // Folder Category Modal State
  isFolderModalVisible = false;
  folderModalLoading = false;
  readonly folderCategoryNameControl = new FormControl<string>('', { nonNullable: true });
  editingFolderId: number | null = null;

  ngOnInit(): void {
    this.categoryControl.valueChanges.subscribe(() => this.onFilterChange());
    this.visibilityControl.valueChanges.subscribe(() => this.onFilterChange());
    this.loadFolderTree();
    this.loadCategories();
    this.loadDatasets();
  }

  loadFolderTree(): void {
    this.treeLoading.set(true);
    this.datasetApi.getFolderTree().subscribe({
      next: (res) => {
        const mappedNodes: NzTreeNodeOptions[] = (res.items || []).map((node) => ({
          title: node.title,
          key: String(node.key),
          expanded: true,
          children: (node.children || []).map((child) => ({
            title: child.title,
            key: String(child.key),
            isLeaf: true,
            item_id: child.item_id,
          })),
        }));
        this.folderTreeNodes.set(mappedNodes);
        this.treeLoading.set(false);
      },
      error: () => this.treeLoading.set(false),
    });
  }

  loadCategories(): void {
    this.datasetApi.getCategories().subscribe({
      next: (res) => {
        if (Array.isArray(res)) {
          this.categories.set(res);
        } else if (res && Array.isArray(res.items)) {
          this.categories.set(res.items);
        }
      },
    });
  }

  loadDatasets(): void {
    this.loading.set(true);
    this.error.set(null);

    const filterParts: string[] = [];
    const catId = this.categoryControl.value;
    if (catId) {
      filterParts.push(`category_id:${catId}`);
    }
    const vis = this.visibilityControl.value;
    if (vis !== null && vis !== '') {
      filterParts.push(`is_public:${vis}`);
    }

    const searchVal = this.searchControl.value.trim();
    this.datasetApi
      .getDatasets({
        page: this.currentPage,
        pagesize: this.pageSize,
        search: searchVal ? `name:${searchVal}` : undefined,
        filter: filterParts.length > 0 ? filterParts.join(',') : undefined,
      })
      .subscribe({
        next: (res) => {
          this.datasets.set(res.items || []);
          this.totalDatasets.set(res.total || 0);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(err?.error?.message || 'Unable to load dataset catalog.');
          this.loading.set(false);
        },
      });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadDatasets();
  }

  clearAllFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue(null);
    this.visibilityControl.setValue('');
    this.onSearch();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadDatasets();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadDatasets();
  }

  onFolderTreeClick(event: NzFormatEmitEvent): void {
    const node = event.node;
    if (node && node.isLeaf && (node.origin as { item_id?: number }).item_id) {
      const itemId = (node.origin as { item_id?: number }).item_id;
      const matched = this.datasets().find((d) => d.id === itemId);
      if (matched) {
        this.searchControl.setValue(matched.name);
        this.onSearch();
      }
    }
  }

  openCreateFolderModal(): void {
    this.editingFolderId = null;
    this.folderCategoryNameControl.setValue('');
    this.isFolderModalVisible = true;
  }

  openRenameFolderModal(node: NzTreeNodeOptions): void {
    const key = String(node.key);
    if (key.startsWith('c-')) {
      const id = parseInt(key.replace('c-', ''), 10);
      this.editingFolderId = id;
      this.folderCategoryNameControl.setValue(node.title);
      this.isFolderModalVisible = true;
    }
  }

  saveFolderCategory(): void {
    const name = this.folderCategoryNameControl.value.trim();
    if (!name) {
      return;
    }

    this.folderModalLoading = true;
    if (this.editingFolderId) {
      this.datasetApi.updateFolderCategory(this.editingFolderId, name).subscribe({
        next: () => {
          this.folderModalLoading = false;
          this.isFolderModalVisible = false;
          this.loadFolderTree();
        },
        error: () => (this.folderModalLoading = false),
      });
    } else {
      this.datasetApi.createFolderCategory(name).subscribe({
        next: () => {
          this.folderModalLoading = false;
          this.isFolderModalVisible = false;
          this.loadFolderTree();
        },
        error: () => (this.folderModalLoading = false),
      });
    }
  }
}
