import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { ConnectionApiService } from './connection-api.service';
import {
  CreateDbDatasetPayload,
  DatabaseConnection,
  PaginatedResponse,
  TestConnectionPayload
} from '../../api/models';

describe('ConnectionApiService', () => {
  let service: ConnectionApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ConnectionApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ConnectionApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should GET /api/v1/database_connections with pagination params', () => {
    const mockRes: PaginatedResponse<DatabaseConnection> = {
      total: 1,
      page: 1,
      items: [
        {
          id: 1,
          name: 'Postgres Warehouse',
          db_type: 3,
          host: 'localhost',
          port: 5432,
          username: 'postgres',
          database: 'warehouse'
        }
      ]
    };

    service.getDatabaseConnections({ page: 1, pagesize: 20 }).subscribe((res) => {
      expect(res).toEqual(mockRes);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/database_connections');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('pagesize')).toBe('20');
    req.flush(mockRes);
  });

  it('should GET /api/v1/database_connections/:id', () => {
    service.getDatabaseConnection(5).subscribe();
    const req = httpMock.expectOne('/api/v1/database_connections/5');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 5, name: 'Warehouse' });
  });

  it('should POST /api/v1/database_connections', () => {
    const payload: Partial<DatabaseConnection> = {
      name: 'New DB',
      db_type: 3,
      host: 'localhost',
      port: 5432
    };
    service.createDatabaseConnection(payload).subscribe();
    const req = httpMock.expectOne('/api/v1/database_connections');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 2, ...payload });
  });

  it('should PUT /api/v1/database_connections/:id', () => {
    service.updateDatabaseConnection(2, { name: 'Renamed DB' }).subscribe();
    const req = httpMock.expectOne('/api/v1/database_connections/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Renamed DB' });
    req.flush({ id: 2, name: 'Renamed DB' });
  });

  it('should DELETE /api/v1/database_connections/:id', () => {
    service.deleteDatabaseConnection(2).subscribe();
    const req = httpMock.expectOne('/api/v1/database_connections/2');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should POST /api/v1/connections for testing connection', () => {
    const payload: TestConnectionPayload = {
      db_type: 3,
      host: 'localhost',
      port: 5432,
      username: 'user',
      password: 'pwd',
      database: 'mydb'
    };
    service.testConnection(payload).subscribe((res) => {
      expect(res.connected).toBe(true);
    });

    const req = httpMock.expectOne('/api/v1/connections');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ connected: true });
  });

  it('should GET /api/v1/connections/:id for listing tables', () => {
    service.getConnectionTables(10).subscribe((res) => {
      expect(res.tables).toContain('patients');
    });

    const req = httpMock.expectOne('/api/v1/connections/10');
    expect(req.request.method).toBe('GET');
    req.flush({ tables: ['patients', 'encounters'] });
  });

  it('should GET /api/v1/connections/:id?table_name=patients for table columns', () => {
    service.getTableColumns(10, 'patients').subscribe((res) => {
      expect(res.columns.length).toBe(1);
    });

    const req = httpMock.expectOne((r) => r.url === '/api/v1/connections/10');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('table_name')).toBe('patients');
    req.flush({ columns: [{ name: 'id', type: 'integer' }] });
  });

  it('should POST /hub_api/post_db with FormData key "json"', () => {
    const payload: CreateDbDatasetPayload = {
      name: 'SQL Dataset',
      category_id: 1,
      connection_id: 10,
      table_name: 'patients',
      is_public: true
    };

    service.createDatasetFromDb(payload).subscribe();

    const req = httpMock.expectOne('/hub_api/post_db');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    const body = req.request.body as FormData;
    expect(body.has('json')).toBe(true);
    expect(body.get('json')).toBe(JSON.stringify(payload));
    req.flush({ id: 50, name: 'SQL Dataset' });
  });

  it('should GET /api/v1/api_connections', () => {
    service.getApiConnections().subscribe();
    const req = httpMock.expectOne('/api/v1/api_connections');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, page: 1, items: [] });
  });

  it('should POST /api/v1/api_connections', () => {
    const payload = { host: 'https://dhis2.example.org', connection_type: 'dhis2' };
    service.createApiConnection(payload).subscribe();
    const req = httpMock.expectOne('/api/v1/api_connections');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 1, ...payload });
  });

  it('should DELETE /api/v1/api_connections/:id', () => {
    service.deleteApiConnection(1).subscribe();
    const req = httpMock.expectOne('/api/v1/api_connections/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Connection deleted' });
  });

  it('should GET /api/v1/connection_logs', () => {
    service.getConnectionLogs().subscribe();
    const req = httpMock.expectOne('/api/v1/connection_logs');
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, page: 1, items: [] });
  });
});
