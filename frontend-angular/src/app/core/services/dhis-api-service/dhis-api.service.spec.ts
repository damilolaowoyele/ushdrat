import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { DhisApiService } from './dhis-api.service';
import {
  DhisFetchStructurePayload,
  DhisLoginPayload,
  DhisLoginResponse,
  DhisSyncNowPayload,
  FileDatasourceUploadPayload,
  OrganisationMapping,
  PaginatedResponse
} from '../../api/models';

describe('DhisApiService', () => {
  let service: DhisApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DhisApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(DhisApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST /api/v1/dhis with type_of_process: "login"', () => {
    const payload: DhisLoginPayload = {
      url: 'https://play.dhis2.org/demo',
      username: 'admin',
      password: 'district',
      type_of_process: 'login'
    };

    const mockResponse: DhisLoginResponse = {
      org_unit: 'ou123',
      datasets: [{ id: 'ds1', name: 'ANC Dataset' }],
      columns: [],
      data_elements: [],
      indicators: []
    };

    service.loginDhis(payload).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('/api/v1/dhis');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);
  });

  it('should POST /api/v1/dhis with type_of_process: "fetch_data_structure"', () => {
    const payload: DhisFetchStructurePayload = {
      url: 'https://play.dhis2.org/demo',
      username: 'admin',
      password: 'district',
      type_of_process: 'fetch_data_structure',
      dx: 'de1;de2',
      ou: 'ou1',
      start_date: '2026-01-01',
      period_type: 'Monthly'
    };

    service.fetchDataStructure(payload).subscribe((res) => {
      expect(res.message).toContain('job created');
    });

    const req = httpMock.expectOne('/api/v1/dhis');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ message: 'DHIS2 data fetch job created' });
  });

  it('should POST /api/v1/dhis with type_of_process: "sync_now"', () => {
    const payload: DhisSyncNowPayload = {
      connection_id: 12,
      type_of_process: 'sync_now'
    };

    service.syncNow(payload).subscribe((res) => {
      expect(res.message).toBe('success');
    });

    const req = httpMock.expectOne('/api/v1/dhis');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ message: 'success' });
  });

  it('should POST /hub_api/post_dhis with FormData "json" key', () => {
    const payload = {
      name: 'DHIS2 Dataset',
      category_id: 2,
      is_public: 'true'
    };

    service.createDatasetFromDhis(payload).subscribe();

    const req = httpMock.expectOne('/hub_api/post_dhis');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('json')).toBe(true);
    expect(body.get('json')).toBe(JSON.stringify(payload));
    req.flush({ id: 10, name: 'DHIS2 Dataset' });
  });

  it('should GET /api/v1/organisation-mappings', () => {
    const mockRes: PaginatedResponse<OrganisationMapping> = {
      total: 1,
      page: 1,
      items: [{ id: 1, name: 'National Facility Mapping' }]
    };

    service.getOrganisationMappings({ page: 1, pagesize: 20 }).subscribe((res) => {
      expect(res).toEqual(mockRes);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/organisation-mappings');
    expect(req.request.method).toBe('GET');
    req.flush(mockRes);
  });

  it('should POST /api/v1/organisation-mappings with multipart "file", "json", "sheet_name"', () => {
    const file = new File(['content'], 'mapping.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    service.uploadOrganisationMapping('Facility Master', file, 'SheetA', 4).subscribe();

    const req = httpMock.expectOne('/api/v1/organisation-mappings');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('file')).toBe(true);
    expect(body.has('json')).toBe(true);
    expect(body.get('json')).toBe(JSON.stringify({ id: 4, name: 'Facility Master' }));
    expect(body.get('sheet_name')).toBe('SheetA');
    req.flush({ id: 4, name: 'Facility Master' });
  });

  it('should POST /api/v1/file-datasource with multipart "file", "json", "sheet_name"', () => {
    const file = new File(['col1,col2\n1,2'], 'data.csv', { type: 'text/csv' });
    const payload: FileDatasourceUploadPayload = {
      data_file_org_column: 'facility',
      mapping_org_column: 'facility_name',
      master_facility_id_column: 'mfl_code',
      period_column: 'month',
      mappings: [{ source_column_name: 'anc_1', data_element: 10 }]
    };

    service.uploadFileDatasource(payload, file).subscribe();

    const req = httpMock.expectOne('/api/v1/file-datasource');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('file')).toBe(true);
    expect(body.has('json')).toBe(true);
    expect(body.get('json')).toBe(JSON.stringify(payload));
    req.flush({ message: 'Ingestion completed' });
  });

  it('should GET /api/v1/organisation-units', () => {
    service.getOrganisationUnits({ filter: 'level:2' }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/api/v1/organisation-units');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('filter')).toBe('level:2');
    req.flush({ total: 0, page: 1, items: [] });
  });

  it('should GET /api/v1/data-elements', () => {
    service.getDataElements().subscribe();
    const req = httpMock.expectOne('/api/v1/data-elements');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, page: 1, items: [] });
  });

  it('should GET /api/v1/period_types', () => {
    service.getPeriodTypes().subscribe();
    const req = httpMock.expectOne('/api/v1/period_types');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, page: 1, items: [] });
  });
});
