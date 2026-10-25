import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { DatasetApiService } from './dataset-api.service';
import {
  CreateFileDatasetPayload,
  Dataset,
  DatasetDetailResponse,
  DatasetFileVersion,
  PaginatedResponse,
  ShareRequest
} from '../../api/models';

describe('DatasetApiService', () => {
  let service: DatasetApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DatasetApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(DatasetApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // Catalog & Folders
  // ---------------------------------------------------------------------------

  it('should GET /api/v1/datasets with query parameters', () => {
    const mockDatasets: PaginatedResponse<Dataset> = {
      total: 1,
      page: 1,
      items: [
        {
          id: 1,
          name: 'HMIS Report',
          is_public: true,
          created_at: '2026-10-22',
          user_id: 1,
          category_id: 2,
          slug: 'hmis-report',
          uid: 'u-1'
        }
      ]
    };

    service.getDatasets({ page: 2, pagesize: 10, filter: 'category_id:2' }).subscribe((res) => {
      expect(res).toEqual(mockDatasets);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/datasets');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pagesize')).toBe('10');
    expect(req.request.params.get('filter')).toBe('category_id:2');
    req.flush(mockDatasets);
  });

  it('should GET /api/v1/datasets/:id', () => {
    service.getDatasetById(42).subscribe();
    const req = httpMock.expectOne('/api/v1/datasets/42');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 42, name: 'Sample' });
  });

  it('should PUT /api/v1/datasets/:id', () => {
    service.updateDataset(42, { name: 'Renamed' }).subscribe();
    const req = httpMock.expectOne('/api/v1/datasets/42');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Renamed' });
    req.flush({ id: 42, name: 'Renamed' });
  });

  it('should DELETE /api/v1/datasets/:id', () => {
    service.deleteDataset(42).subscribe();
    const req = httpMock.expectOne('/api/v1/datasets/42');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should GET /api/v1/categories', () => {
    service.getCategories().subscribe();
    const req = httpMock.expectOne('/api/v1/categories');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'Health' }]);
  });

  it('should GET /api/v1/folder_categories', () => {
    service.getFolderCategories().subscribe();
    const req = httpMock.expectOne('/api/v1/folder_categories');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 1, page: 1, items: [] });
  });

  it('should POST /api/v1/folder_categories', () => {
    service.createFolderCategory('Reports').subscribe();
    const req = httpMock.expectOne('/api/v1/folder_categories');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Reports' });
    req.flush({ id: 1, name: 'Reports' });
  });

  it('should PUT /api/v1/folder_categories/:id', () => {
    service.updateFolderCategory(1, 'Updated Reports').subscribe();
    const req = httpMock.expectOne('/api/v1/folder_categories/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Updated Reports' });
    req.flush({ id: 1, name: 'Updated Reports' });
  });

  it('should GET /api/v1/folder_items', () => {
    service.getFolderTree().subscribe();
    const req = httpMock.expectOne('/api/v1/folder_items');
    expect(req.request.method).toBe('GET');
    req.flush({ items: [] });
  });

  it('should GET /api/v1/shares with query params', () => {
    service.getShares(10, 'dataset').subscribe();
    const req = httpMock.expectOne((r) => r.url === '/api/v1/shares');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('item_id')).toBe('10');
    expect(req.request.params.get('item_type')).toBe('dataset');
    req.flush({ users_share: [], teams_share: [] });
  });

  it('should POST /api/v1/shares', () => {
    const payload: ShareRequest = {
      shared_with_users: [{ user_id: 2, item_id: 10, item_type: 'dataset', role: 1 }],
      shared_with_teams: []
    };
    service.saveShares(payload).subscribe();
    const req = httpMock.expectOne('/api/v1/shares');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ share: { users: [], teams: [] } });
  });

  it('should DELETE /api/v1/shares with id param', () => {
    service.deleteShare(5).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/api/v1/shares');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.params.get('id')).toBe('5');
    req.flush({ message: 'Dataset share 5 deleted' });
  });

  // ---------------------------------------------------------------------------
  // Hub Operations
  // ---------------------------------------------------------------------------

  it('should GET /hub_api/<slug> without version', () => {
    service.getDatasetDetail('clinical-indicators').subscribe();
    const req = httpMock.expectOne('/hub_api/clinical-indicators');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 1, name: 'Clinical Indicators' } as unknown as DatasetDetailResponse);
  });

  it('should GET /hub_api/<slug>?version=v1.2 with version param', () => {
    service.getDatasetDetail('clinical-indicators', 'v1.2').subscribe();
    const req = httpMock.expectOne((r) => r.url === '/hub_api/clinical-indicators');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('version')).toBe('v1.2');
    req.flush({ id: 1, name: 'Clinical Indicators' } as unknown as DatasetDetailResponse);
  });

  it('should POST /hub_api/<slug>/data for paginated filtered tabular data', () => {
    const pageReq = {
      version: 'v1.0',
      page_size: 25,
      page: 2,
      shuffle: false,
      filters: [{ field: 'state', op: '=' as const, value: 'Lagos' }]
    };
    service.getDataPage('clinical-indicators', pageReq).subscribe();
    const req = httpMock.expectOne('/hub_api/clinical-indicators/data');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      ...pageReq,
      shuffle: 'false'
    });
    req.flush({ data: [], rows: 0 });
  });

  it('should stringify boolean shuffle to "true" or "false" in getDataPage POST', () => {
    service.getDataPage('clinical-indicators', { shuffle: true }).subscribe();
    const req1 = httpMock.expectOne('/hub_api/clinical-indicators/data');
    expect(req1.request.body.shuffle).toBe('true');
    req1.flush({ data: [], rows: 0 });

    service.getDataPage('clinical-indicators', { shuffle: false }).subscribe();
    const req2 = httpMock.expectOne('/hub_api/clinical-indicators/data');
    expect(req2.request.body.shuffle).toBe('false');
    req2.flush({ data: [], rows: 0 });
  });

  it('should GET /hub_api/<slug>/data with query params', () => {
    service.getDataPageGet('clinical-indicators', 'v1.0', 50, 3, true).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/hub_api/clinical-indicators/data');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('version')).toBe('v1.0');
    expect(req.request.params.get('page_size')).toBe('50');
    expect(req.request.params.get('page')).toBe('3');
    expect(req.request.params.get('shuffle')).toBe('true');
    req.flush({ data: [], rows: 0 });
  });

  it('should GET /hub_api/<slug>/versions', () => {
    const mockVersions: DatasetFileVersion[] = [
      { id: 1, version_code: 'v1.0', rows: 100, created_at: '2026-10-22' }
    ];
    service.getVersions('clinical-indicators').subscribe((res) => {
      expect(res).toEqual(mockVersions);
    });
    const req = httpMock.expectOne('/hub_api/clinical-indicators/versions');
    expect(req.request.method).toBe('GET');
    req.flush(mockVersions);
  });

  it('should POST /hub_api/upload with FormData file', () => {
    const file = new File(['col1,col2\n1,2'], 'test.csv', { type: 'text/csv' });
    service.uploadStagingFile(file).subscribe();

    const req = httpMock.expectOne('/hub_api/upload');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('file')).toBe(true);
    req.flush({ file_path: 'test.parquet', file_schema: [], rows: 1 });
  });

  it('should POST /hub_api with FormData "json" key and optional file', () => {
    const payload: CreateFileDatasetPayload = {
      name: 'New Dataset',
      category_id: 1,
      is_public: true,
      file_name: 'test.parquet',
      rows: 100,
      columns: [{ name: 'val', data_type: 'int' }]
    };
    service.createDataset(payload).subscribe();

    const req = httpMock.expectOne('/hub_api');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('json')).toBe(true);
    expect(body.get('json')).toBe(JSON.stringify(payload));
    req.flush({ id: 99, name: 'New Dataset' });
  });

  it('should POST /api/v1/dataset_files', () => {
    const payload = {
      filename: 'version2.parquet',
      dataset_id: 10,
      rows: 250,
      columns: []
    };
    service.createDatasetVersion(payload).subscribe();

    const req = httpMock.expectOne('/api/v1/dataset_files');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ message: 'File uploaded successfully', file_path: 'version2.parquet' });
  });

  it('should create reactive datasetDetailResource', () => {
    const slug = signal<string | undefined>('my-slug');
    const version = signal<string | undefined>('v1');
    const resource = service.datasetDetailResource(slug, version);

    expect(resource).toBeDefined();
    expect(typeof resource.status).toBe('function');
  });
});
