import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { of, throwError } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { WorkspaceOverviewComponent } from './workspace-overview.component';
import { WorkspaceApiService } from '../../../core/services/workspace-api-service/workspace-api.service';
import { APP_ICONS } from '../../../core/icons';
import { AppInfoResponse, WorkspaceSummaryResponse } from '../../../core/api/models';

describe('WorkspaceOverviewComponent', () => {
  let component: WorkspaceOverviewComponent;
  let fixture: ComponentFixture<WorkspaceOverviewComponent>;
  let mockWorkspaceApi: {
    getWorkspaceSummary: ReturnType<typeof vi.fn>;
    getAppInfo: ReturnType<typeof vi.fn>;
  };

  const dummySummary: WorkspaceSummaryResponse = {
    datasets: [
      {
        id: 1,
        name: 'Nigeria Health Survey',
        description: 'National clinical survey 2026',
        is_public: true,
        created_at: '2026-10-22T08:00:00Z',
        user_id: 1,
        category_id: 1,
        category: 'Health',
        slug: 'nigeria-health-survey',
        uid: 'u-123'
      }
    ],
    charts: [
      {
        id: 10,
        name: 'Malaria Trends',
        dataset_id: 1,
        chart_type: 'line'
      }
    ],
    dashboards: [
      {
        id: 20,
        title: 'National Surveillance',
        charts: [10]
      }
    ],
    queries: []
  };

  const dummyAppInfo: AppInfoResponse = {
    name: 'Unified Data Repository',
    version: '1.0.0',
    description: 'Enterprise data hub'
  };

  beforeEach(async () => {
    mockWorkspaceApi = {
      getWorkspaceSummary: vi.fn().mockReturnValue(of(dummySummary)),
      getAppInfo: vi.fn().mockReturnValue(of(dummyAppInfo))
    };

    await TestBed.configureTestingModule({
      imports: [WorkspaceOverviewComponent],
      providers: [
        provideRouter([]),
        provideNzIcons(APP_ICONS),
        { provide: WorkspaceApiService, useValue: mockWorkspaceApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load workspace data on init', () => {
    expect(component).toBeTruthy();
    expect(mockWorkspaceApi.getWorkspaceSummary).toHaveBeenCalled();
    expect(mockWorkspaceApi.getAppInfo).toHaveBeenCalled();
    expect(component.loading()).toBe(false);
    expect(component.summary()?.datasets.length).toBe(1);
    expect(component.summary()?.charts.length).toBe(1);
    expect(component.appInfo()?.name).toBe('Unified Data Repository');
  });

  it('should display error message when loading fails', () => {
    mockWorkspaceApi.getWorkspaceSummary.mockReturnValue(
      throwError(() => ({ error: { message: 'Network timeout' } }))
    );

    component.loadWorkspaceData();
    fixture.detectChanges();

    expect(component.loading()).toBe(false);
    expect(component.error()).toBe('Network timeout');
  });
});
