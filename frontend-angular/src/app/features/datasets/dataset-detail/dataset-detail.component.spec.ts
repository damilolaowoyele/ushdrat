import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { DatasetDetailComponent } from './dataset-detail.component';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import { APP_ICONS } from '../../../core/icons';
import { DatasetDetailResponse, DatasetDataPageResponse } from '../../../core/api/models';

describe('DatasetDetailComponent', () => {
  let component: DatasetDetailComponent;
  let fixture: ComponentFixture<DatasetDetailComponent>;
  let mockDatasetApi: {
    getDatasetDetail: ReturnType<typeof vi.fn>;
    getDataPage: ReturnType<typeof vi.fn>;
    uploadStagingFile: ReturnType<typeof vi.fn>;
    createDatasetVersion: ReturnType<typeof vi.fn>;
    getShares: ReturnType<typeof vi.fn>;
    saveShares: ReturnType<typeof vi.fn>;
  };

  const dummyDetail: DatasetDetailResponse = {
    id: 1,
    name: 'Clinical Indicators',
    description: 'Monthly health metrics',
    is_public: true,
    created_at: '2026-10-22',
    user_id: 1,
    category_id: 2,
    category: 'Health',
    slug: 'clinical-indicators',
    uid: 'u-1',
    tags: ['malaria', 'anc'],
    preview: [{ state: 'Lagos', cases: 100 }],
    version: 'v1.0',
    version_id: 10,
    versions: [
      { id: 10, version_code: 'v1.0', rows: 100, created_at: '2026-10-22' }
    ],
    columns: [
      { name: 'state', data_type: 'string', description: 'State name' },
      { name: 'cases', data_type: 'integer', description: 'Incident cases' }
    ],
    user: { id: 1, username: 'admin', firstName: 'John' }
  };

  const dummyDataPage: DatasetDataPageResponse = {
    rows: 1,
    page: 1,
    page_size: 20,
    columns: ['state', 'cases'],
    data: [{ state: 'Lagos', cases: 100 }]
  };

  beforeEach(async () => {
    mockDatasetApi = {
      getDatasetDetail: vi.fn().mockReturnValue(of(dummyDetail)),
      getDataPage: vi.fn().mockReturnValue(of(dummyDataPage)),
      uploadStagingFile: vi.fn().mockReturnValue(of({ file_path: 'v2.parquet', file_schema: [], rows: 50 })),
      createDatasetVersion: vi.fn().mockReturnValue(of({ message: 'Success', version_code: 'v2.0' })),
      getShares: vi.fn().mockReturnValue(of({ users_share: [], teams_share: [] })),
      saveShares: vi.fn().mockReturnValue(of({ share: { users: [], teams: [] } }))
    };

    await TestBed.configureTestingModule({
      imports: [DatasetDetailComponent],
      providers: [
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: DatasetApiService, useValue: mockDatasetApi },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'slug' ? 'clinical-indicators' : null)
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DatasetDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load dataset detail on init', () => {
    expect(component).toBeTruthy();
    expect(mockDatasetApi.getDatasetDetail).toHaveBeenCalledWith('clinical-indicators', undefined);
    expect(mockDatasetApi.getDataPage).toHaveBeenCalled();
    expect(component.dataset()?.name).toBe('Clinical Indicators');
    expect(component.selectedVersion()).toBe('v1.0');
    expect(component.gridData().length).toBe(1);
  });

  it('should add and remove active filter rows', () => {
    component.addFilterRow();
    expect(component.activeFilterRows().length).toBe(1);
    expect(component.activeFilterRows()[0].field.value).toBe('state');

    component.activeFilterRows()[0].value.setValue('Lagos');
    component.applyFilters();
    expect(mockDatasetApi.getDataPage).toHaveBeenCalledWith(
      'clinical-indicators',
      expect.objectContaining({
        filters: [{ field: 'state', op: '=', value: 'Lagos' }]
      })
    );

    component.removeFilterRow(0);
    expect(component.activeFilterRows().length).toBe(0);
  });

  it('should trigger upload version workflow', () => {
    component.openUploadVersionModal();
    expect(component.isVersionModalVisible).toBe(true);

    component.stagedResult = { file_path: 'v2.parquet', file_schema: [], rows: 50 };
    component.newVersionCodeControl.setValue('v2.0');
    component.submitNewVersion();

    expect(mockDatasetApi.createDatasetVersion).toHaveBeenCalledWith(
      expect.objectContaining({
        dataset_id: 1,
        filename: 'v2.parquet',
        version_code: 'v2.0'
      })
    );
  });

  it('should trigger share dataset workflow', () => {
    component.openShareModal();
    expect(component.isShareModalVisible).toBe(true);
    expect(mockDatasetApi.getShares).toHaveBeenCalledWith(1, 'dataset');

    component.shareTargetUserIdControl.setValue(5);
    component.shareRoleControl.setValue(1);
    component.submitShare();

    expect(mockDatasetApi.saveShares).toHaveBeenCalledWith({
      shared_with_users: [{ user_id: 5, item_id: 1, item_type: 'dataset', role: 1 }],
      shared_with_teams: []
    });
  });

  it('should serialize shuffle parameter as string in getDataPage request', () => {
    mockDatasetApi.getDataPage.mockClear();
    component.shuffleControl.setValue(false);
    component.loadDataExplorerPage();
    expect(mockDatasetApi.getDataPage).toHaveBeenCalledWith(
      'clinical-indicators',
      expect.objectContaining({
        shuffle: 'false',
        page: 1,
        page_size: 20
      })
    );

    component.shuffleControl.setValue(true);
    component.loadDataExplorerPage();
    expect(mockDatasetApi.getDataPage).toHaveBeenCalledWith(
      'clinical-indicators',
      expect.objectContaining({
        shuffle: 'true'
      })
    );
  });

  it('should populate grid data and derive total count from total_records in actual API response', () => {
    mockDatasetApi.getDataPage.mockReturnValue(
      of({
        data: [
          { state: 'Bauchi', facility_count: 12 },
          { state: 'Gombe', facility_count: 8 }
        ],
        columns: ['state', 'facility_count'],
        total_records: 20,
        total_pages: 1,
        page: 1,
        page_size: 20
      })
    );

    component.loadDataExplorerPage();

    expect(component.gridData().length).toBe(2);
    expect(component.gridColumns()).toEqual(['state', 'facility_count']);
    expect(component.totalRows()).toBe(20);
    expect(component.gridError()).toBeNull();
  });

  it('should safely handle missing or mismatched pagination metadata without fabricating counts', () => {
    // If backend returns data exceeding total_records metadata (e.g. 30 items returned, total_records: 20)
    const thirtyItems = Array.from({ length: 30 }, (_, i) => ({ id: i + 1 }));
    mockDatasetApi.getDataPage.mockReturnValue(
      of({
        data: thirtyItems,
        total_records: 20,
        page: 1,
        page_size: 50
      })
    );

    component.loadDataExplorerPage();

    expect(component.gridData().length).toBe(30);
    expect(component.totalRows()).toBe(30);

    // If both total_records and rows are undefined, falls back safely to returned data length
    mockDatasetApi.getDataPage.mockReturnValue(
      of({
        data: [{ id: 1 }],
        page: 1,
        page_size: 20
      })
    );

    component.loadDataExplorerPage();
    expect(component.totalRows()).toBe(1);
  });

  it('should reset page index and request new page size on onPageSizeChange', () => {
    mockDatasetApi.getDataPage.mockClear();
    component.pageIndex = 3;

    component.onPageSizeChange(50);

    expect(component.pageIndex).toBe(1);
    expect(component.pageSizeControl.value).toBe(50);
    expect(mockDatasetApi.getDataPage).toHaveBeenCalledWith(
      'clinical-indicators',
      expect.objectContaining({
        page: 1,
        page_size: 50
      })
    );
  });

  it('should handle HTTP error without masquerading as an ordinary empty dataset', () => {
    mockDatasetApi.getDataPage.mockReturnValue(
      throwError(() => ({
        error: { message: 'Internal Server Error' },
        status: 500
      }))
    );

    component.loadDataExplorerPage();

    expect(component.gridLoading()).toBe(false);
    expect(component.gridData()).toEqual([]);
    expect(component.gridError()).toBe('Internal Server Error');
  });

  it('should display specific error message for HTTP 401 authentication error', () => {
    const errorMsg = component.formatHttpError({ status: 401 }, 'Unable to retrieve dataset details.');
    expect(errorMsg).toBe('Authentication required. Please sign in to access this dataset.');
  });

  it('should display specific error message for HTTP 403 access denied error', () => {
    const errorMsg = component.formatHttpError({ status: 403 }, 'Unable to retrieve dataset details.');
    expect(errorMsg).toBe('Access denied. You do not have permission to access this dataset.');
  });

  it('should display specific error message for HTTP 404 dataset not found error', () => {
    const errorMsg = component.formatHttpError({ status: 404 }, 'Unable to retrieve dataset details.');
    expect(errorMsg).toBe('Dataset not found. The requested dataset does not exist or may have been removed.');
  });

  it('should sanitize and display server error message when backend returns HTTP 500 HTML error page', () => {
    const htmlError = {
      status: 500,
      error: '<!doctype html><html lang=en><title>500 Internal Server Error</title><h1>Internal Server Error</h1></html>'
    };
    const errorMsg = component.formatHttpError(htmlError, 'Unable to retrieve dataset details.');
    expect(errorMsg).toBe('Server error (500): The server encountered an internal error while processing the request.');
    expect(errorMsg).not.toContain('<html');
  });

  it('should display network error message when status is 0', () => {
    const errorMsg = component.formatHttpError({ status: 0 }, 'Unable to retrieve dataset details.');
    expect(errorMsg).toBe('Network error: Unable to reach the server. Please check your network connection.');
  });

  it('should update main component error signal on loadDatasetDetail failure with formatted message', () => {
    mockDatasetApi.getDatasetDetail.mockReturnValue(
      throwError(() => ({
        status: 500,
        error: '<!doctype html><h1>AttributeError</h1>'
      }))
    );

    component.loadDatasetDetail();

    expect(component.loading()).toBe(false);
    expect(component.error()).toBe('Server error (500): The server encountered an internal error while processing the request.');
  });
});
