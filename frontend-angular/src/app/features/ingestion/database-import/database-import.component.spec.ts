import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { DatabaseImportComponent } from './database-import.component';
import { APP_ICONS } from '../../../core/icons';
import { ConnectionApiService } from '../../../core/services/connection-api-service/connection-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  Category,
  CreateDbDatasetPayload,
  DatabaseConnection,
  Dataset,
  FolderCategory,
  PaginatedResponse,
  TableColumnsResponse,
  TablesResponse,
  TestConnectionResponse
} from '../../../core/api/models';

describe('DatabaseImportComponent', () => {
  let component: DatabaseImportComponent;
  let fixture: ComponentFixture<DatabaseImportComponent>;
  let mockConnectionApi: {
    getDatabaseConnections: ReturnType<typeof vi.fn>;
    testConnection: ReturnType<typeof vi.fn>;
    createDatabaseConnection: ReturnType<typeof vi.fn>;
    getConnectionTables: ReturnType<typeof vi.fn>;
    getTableColumns: ReturnType<typeof vi.fn>;
    createDatasetFromDb: ReturnType<typeof vi.fn>;
  };
  let mockDatasetApi: {
    getCategories: ReturnType<typeof vi.fn>;
    getFolderCategories: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  const mockConnections: PaginatedResponse<DatabaseConnection> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 5,
        name: 'Warehouse Postgres',
        db_type: 3,
        host: '10.0.0.1',
        port: 5432,
        username: 'analyst',
        database: 'dw_reporting'
      }
    ]
  };

  const mockCategories: Category[] = [{ id: 1, name: 'Surveillance' }];

  const mockFolderCategories: PaginatedResponse<FolderCategory> = {
    total: 1,
    page: 1,
    items: [{ id: 8, name: 'SQL Snapshots' }]
  };

  const mockTables: TablesResponse = {
    tables: ['dim_facilities', 'fact_patient_visits']
  };

  const mockColumns: TableColumnsResponse = {
    columns: [
      { name: 'visit_id', type: 'BIGINT' },
      { name: 'facility_id', type: 'VARCHAR' },
      { name: 'diagnosis', type: 'TEXT' }
    ]
  };

  const mockCreatedDataset: Dataset = {
    id: 101,
    name: 'fact patient visits',
    slug: 'fact-patient-visits',
    uid: 'uid-101',
    category_id: 1,
    is_public: false,
    created_at: '2026-01-01',
    user_id: 1
  };

  beforeEach(async () => {
    mockConnectionApi = {
      getDatabaseConnections: vi.fn().mockReturnValue(of(mockConnections)),
      getConnectionTables: vi.fn().mockReturnValue(of(mockTables)),
      getTableColumns: vi.fn().mockReturnValue(of(mockColumns)),
      createDatasetFromDb: vi.fn().mockReturnValue(of(mockCreatedDataset)),
      testConnection: vi.fn(),
      createDatabaseConnection: vi.fn()
    };

    mockDatasetApi = {
      getCategories: vi.fn().mockReturnValue(of(mockCategories)),
      getFolderCategories: vi.fn().mockReturnValue(of(mockFolderCategories))
    };

    await TestBed.configureTestingModule({
      imports: [DatabaseImportComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: ConnectionApiService, useValue: mockConnectionApi },
        { provide: DatasetApiService, useValue: mockDatasetApi }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(DatabaseImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load saved connections and categories', () => {
    expect(component).toBeTruthy();
    expect(mockConnectionApi.getDatabaseConnections).toHaveBeenCalled();
    expect(component.connections().length).toBe(1);
    expect(component.categories().length).toBe(1);
    expect(component.folderCategories().length).toBe(1);
  });

  it('should test connection credentials in modal', () => {
    const testResp: TestConnectionResponse = { connected: true, message: 'OK' };
    mockConnectionApi.testConnection.mockReturnValue(of(testResp));

    component.openNewConnectionModal();
    component.newConnName = 'Test PG';
    component.newConnDatabase = 'postgres';
    component.testConnection();

    expect(mockConnectionApi.testConnection).toHaveBeenCalled();
    expect(component.testConnectionResult()).toEqual(testResp);
  });

  it('should load tables when connection is selected', () => {
    component.onSelectConnection(5);

    expect(component.selectedConnectionId()).toBe(5);
    expect(mockConnectionApi.getConnectionTables).toHaveBeenCalledWith(5);
    expect(component.tables()).toEqual(['dim_facilities', 'fact_patient_visits']);
  });

  it('should introspect table columns when table is clicked', () => {
    component.selectedConnectionId.set(5);
    component.onSelectTable('fact_patient_visits');

    expect(component.selectedTable()).toBe('fact_patient_visits');
    expect(component.datasetName).toBe('fact patient visits');
    expect(mockConnectionApi.getTableColumns).toHaveBeenCalledWith(5, 'fact_patient_visits');
    expect(component.tableColumns().length).toBe(3);
  });

  it('should publish database snapshot and serialize is_public as string', () => {
    component.selectedConnectionId.set(5);
    component.selectedTable.set('fact_patient_visits');
    component.datasetName = 'Fact Patient Visits Snapshot';
    component.selectedCategoryId = 1;
    component.selectedFolderId = 8;
    component.isPublic = true;

    component.publishDataset();

    expect(mockConnectionApi.createDatasetFromDb).toHaveBeenCalled();
    const payload = mockConnectionApi.createDatasetFromDb.mock.calls[0][0] as CreateDbDatasetPayload;
    expect(payload.connection_id).toBe(5);
    expect(payload.table_name).toBe('fact_patient_visits');
    expect(payload.is_public).toBe('true');
    expect(payload.folder_id).toBe(8);
    expect(router.navigate).toHaveBeenCalledWith(['/datasets', 'fact-patient-visits']);
  });
});
