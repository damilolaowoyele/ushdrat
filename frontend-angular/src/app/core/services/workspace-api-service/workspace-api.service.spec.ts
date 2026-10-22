import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { WorkspaceApiService } from './workspace-api.service';
import { AppInfoResponse, WorkspaceSummaryResponse } from '../../api/models';

describe('WorkspaceApiService', () => {
  let service: WorkspaceApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WorkspaceApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(WorkspaceApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call GET /api/v1/workspaces for workspace summary', () => {
    const mockSummary: WorkspaceSummaryResponse = {
      charts: [],
      datasets: [],
      dashboards: [],
      queries: []
    };

    service.getWorkspaceSummary().subscribe((res) => {
      expect(res).toEqual(mockSummary);
    });

    const req = httpMock.expectOne('/api/v1/workspaces');
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);
  });

  it('should call GET /api/app-info for app info', () => {
    const mockInfo: AppInfoResponse = {
      name: 'Unified Data Repository',
      version: '1.0.0',
      description: 'HMIS Analytics Warehouse'
    };

    service.getAppInfo().subscribe((res) => {
      expect(res).toEqual(mockInfo);
    });

    const req = httpMock.expectOne('/api/app-info');
    expect(req.request.method).toBe('GET');
    req.flush(mockInfo);
  });

  it('should create reactive workspaceSummaryResource', () => {
    const resource = service.workspaceSummaryResource();
    expect(resource).toBeDefined();
    expect(typeof resource.status).toBe('function');
  });
});
