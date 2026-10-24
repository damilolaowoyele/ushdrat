import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { DatasetCatalogComponent } from './dataset-catalog.component';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import { APP_ICONS } from '../../../core/icons';
import { Category, Dataset, PaginatedResponse } from '../../../core/api/models';

describe('DatasetCatalogComponent', () => {
  let component: DatasetCatalogComponent;
  let fixture: ComponentFixture<DatasetCatalogComponent>;
  let mockDatasetApi: {
    getDatasets: ReturnType<typeof vi.fn>;
    getCategories: ReturnType<typeof vi.fn>;
    getFolderTree: ReturnType<typeof vi.fn>;
    createFolderCategory: ReturnType<typeof vi.fn>;
    updateFolderCategory: ReturnType<typeof vi.fn>;
  };

  const dummyDatasets: PaginatedResponse<Dataset> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 1,
        name: 'DHIS2 Monthly Sync',
        slug: 'dhis2-monthly-sync',
        uid: 'u-abc',
        category_id: 1,
        category: 'Health',
        user_id: 2,
        is_public: true,
        created_at: '2026-10-22'
      }
    ]
  };

  const dummyCategories: Category[] = [{ id: 1, name: 'Health' }];

  beforeEach(async () => {
    mockDatasetApi = {
      getDatasets: vi.fn().mockReturnValue(of(dummyDatasets)),
      getCategories: vi.fn().mockReturnValue(of(dummyCategories)),
      getFolderTree: vi.fn().mockReturnValue(of({ items: [] })),
      createFolderCategory: vi.fn().mockReturnValue(of({ id: 1, name: 'New Folder' })),
      updateFolderCategory: vi.fn().mockReturnValue(of({ id: 1, name: 'Renamed Folder' }))
    };

    await TestBed.configureTestingModule({
      imports: [DatasetCatalogComponent],
      providers: [
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: DatasetApiService, useValue: mockDatasetApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DatasetCatalogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load datasets on initialization', () => {
    expect(component).toBeTruthy();
    expect(mockDatasetApi.getDatasets).toHaveBeenCalled();
    expect(mockDatasetApi.getCategories).toHaveBeenCalled();
    expect(mockDatasetApi.getFolderTree).toHaveBeenCalled();
    expect(component.datasets().length).toBe(1);
    expect(component.totalDatasets()).toBe(1);
  });

  it('should filter datasets on search', () => {
    component.searchControl.setValue('Monthly');
    component.onSearch();

    expect(mockDatasetApi.getDatasets).toHaveBeenCalledWith(
      expect.objectContaining({
        search: 'name:Monthly',
        page: 1
      })
    );
  });

  it('should create folder category', () => {
    component.openCreateFolderModal();
    component.folderCategoryNameControl.setValue('New Folder');
    component.saveFolderCategory();

    expect(mockDatasetApi.createFolderCategory).toHaveBeenCalledWith('New Folder');
  });

  it('should toggle between table and grid view modes', () => {
    expect(component.viewMode()).toBe('table');
    component.viewMode.set('grid');
    expect(component.viewMode()).toBe('grid');
    component.viewMode.set('table');
    expect(component.viewMode()).toBe('table');
  });

  it('should handle pagination changes', () => {
    component.onPageChange(2);
    expect(component.currentPage).toBe(2);
    expect(mockDatasetApi.getDatasets).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 2,
        pagesize: 12,
      })
    );
  });

  it('should clear all filters', () => {
    component.searchControl.setValue('test');
    component.categoryControl.setValue(1);
    component.visibilityControl.setValue('true');

    component.clearAllFilters();

    expect(component.searchControl.value).toBe('');
    expect(component.categoryControl.value).toBeNull();
    expect(component.visibilityControl.value).toBe('');
    expect(mockDatasetApi.getDatasets).toHaveBeenCalled();
  });
});
