import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { Dhis2SyncComponent } from './dhis2-sync.component';
import { APP_ICONS } from '../../../core/icons';
import { DhisApiService } from '../../../core/services/dhis-api-service/dhis-api.service';
import { ConnectionApiService } from '../../../core/services/connection-api-service/connection-api.service';
import { DatasetApiService } from '../../../core/services/dataset-api-service/dataset-api.service';
import {
  ApiConnection,
  Category,
  ConnectionLog,
  Dataset,
  DhisLoginResponse,
  OrganisationMapping,
  PaginatedResponse,
  PeriodType
} from '../../../core/api/models';

describe('Dhis2SyncComponent', () => {
  let component: Dhis2SyncComponent;
  let fixture: ComponentFixture<Dhis2SyncComponent>;
  let mockDhisApi: {
    loginDhis: ReturnType<typeof vi.fn>;
    fetchDataStructure: ReturnType<typeof vi.fn>;
    syncNow: ReturnType<typeof vi.fn>;
    createDatasetFromDhis: ReturnType<typeof vi.fn>;
    getOrganisationMappings: ReturnType<typeof vi.fn>;
    getPeriodTypes: ReturnType<typeof vi.fn>;
  };
  let mockConnectionApi: {
    getApiConnections: ReturnType<typeof vi.fn>;
    getConnectionLogs: ReturnType<typeof vi.fn>;
  };
  let mockDatasetApi: {
    getCategories: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  const mockLoginResponse: DhisLoginResponse = {
    org_unit: 'National Root OU',
    datasets: [{ id: 'ds1', name: 'Maternal Health Dataset', periodType: 'Monthly' }],
    columns: [{ name: 'col1', data_type: 'INT', description: '' }],
    data_elements: [{ id: 'de1', name: 'BCG Doses' }],
    indicators: [{ id: 'ind1', name: 'Immunization Coverage' }]
  };

  const mockConnections: PaginatedResponse<ApiConnection> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 42,
        host: 'https://dhis2.moh.gov',
        username: 'reporter',
        connection_type: 'DHIS2',
        last_synced_at: '2026-02-01'
      }
    ]
  };

  const mockLogs: PaginatedResponse<ConnectionLog> = {
    total: 3,
    page: 1,
    items: [
      { id: 1, connection_id: 42, status: 'COMPLETED', message: 'Sync done' },
      { id: 2, connection_id: 42, status: 'STARTED', message: 'In progress' },
      { id: 3, connection_id: 42, status: 'FAILED', message: 'Timeout', error: 'ECONNRESET' }
    ]
  };

  beforeEach(async () => {
    mockDhisApi = {
      loginDhis: vi.fn().mockReturnValue(of(mockLoginResponse)),
      fetchDataStructure: vi.fn().mockReturnValue(of({ message: 'Pull scheduled' })),
      syncNow: vi.fn().mockReturnValue(of({ message: 'Sync started' })),
      createDatasetFromDhis: vi.fn().mockReturnValue(
        of({ id: 10, slug: 'dhis-snapshot', name: 'DHIS Snapshot' } as Dataset)
      ),
      getOrganisationMappings: vi.fn().mockReturnValue(of({ total: 0, page: 1, items: [] })),
      getPeriodTypes: vi.fn().mockReturnValue(of({ total: 1, page: 1, items: [{ id: 1, name: 'Monthly' }] }))
    };

    mockConnectionApi = {
      getApiConnections: vi.fn().mockReturnValue(of(mockConnections)),
      getConnectionLogs: vi.fn().mockReturnValue(of(mockLogs))
    };

    mockDatasetApi = {
      getCategories: vi.fn().mockReturnValue(of([{ id: 1, name: 'Health' }]))
    };

    await TestBed.configureTestingModule({
      imports: [Dhis2SyncComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: DhisApiService, useValue: mockDhisApi },
        { provide: ConnectionApiService, useValue: mockConnectionApi },
        { provide: DatasetApiService, useValue: mockDatasetApi }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(Dhis2SyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load saved connections, logs, and lookups', () => {
    expect(component).toBeTruthy();
    expect(mockConnectionApi.getApiConnections).toHaveBeenCalled();
    expect(mockConnectionApi.getConnectionLogs).toHaveBeenCalled();
    expect(component.savedConnections().length).toBe(1);
    expect(component.syncLogs().length).toBe(3);
  });

  it('should authenticate with DHIS2 and capture structures', () => {
    component.serverUrl = 'https://dhis2.example.org';
    component.username = 'admin';
    component.password = 'district';

    component.loginToDhis();

    expect(mockDhisApi.loginDhis).toHaveBeenCalledWith({
      type_of_process: 'login',
      url: 'https://dhis2.example.org',
      username: 'admin',
      password: 'district'
    });
    expect(component.dhisData()).toEqual(mockLoginResponse);
    expect(component.selectedOu).toBe('National Root OU');
  });

  it('should schedule harmonized data pull', () => {
    component.serverUrl = 'https://dhis2.example.org';
    component.username = 'admin';
    component.password = 'district';
    component.selectedDx = 'ds1';
    component.selectedOu = 'National Root OU';
    component.startDate = '2026-01-01';
    component.selectedPeriodType = 'Monthly';

    component.triggerHarmonizedPull();

    expect(mockDhisApi.fetchDataStructure).toHaveBeenCalled();
    expect(component.pullResult()?.success).toBe(true);
  });

  it('should create direct dataset from DHIS2', () => {
    component.serverUrl = 'https://dhis2.example.org';
    component.username = 'admin';
    component.password = 'district';
    component.datasetName = 'DHIS Snapshot 2026';
    component.selectedCategoryId = 1;
    component.selectedDx = 'ds1';

    component.createDatasetDirectly();

    expect(mockDhisApi.createDatasetFromDhis).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/datasets', 'dhis-snapshot']);
  });

  it('should trigger sync now for a saved connection', () => {
    component.syncConnectionNow(42);

    expect(mockDhisApi.syncNow).toHaveBeenCalledWith({
      connection_id: 42,
      type_of_process: 'sync_now'
    });
  });

  it('should compute status badges for execution logs correctly', () => {
    expect(component.getLogStatusBadge('COMPLETED').color).toBe('green');
    expect(component.getLogStatusBadge('FAILED').color).toBe('red');
    expect(component.getLogStatusBadge('STARTED').color).toBe('blue');
  });
});
