import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { SchedulerComponent } from './scheduler.component';
import { SchedulerApiService } from '../../../core/services/scheduler-api-service/scheduler-api.service';
import { APP_ICONS } from '../../../core/icons';
import { JobExecution, ScheduledJob } from '../../../core/api/models';

describe('SchedulerComponent', () => {
  let component: SchedulerComponent;
  let fixture: ComponentFixture<SchedulerComponent>;
  let mockSchedulerApi: {
    getTasks: ReturnType<typeof vi.fn>;
    getJobs: ReturnType<typeof vi.fn>;
    createJob: ReturnType<typeof vi.fn>;
    pauseJob: ReturnType<typeof vi.fn>;
    resumeJob: ReturnType<typeof vi.fn>;
    deleteJob: ReturnType<typeof vi.fn>;
    getJobExecutions: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockJobs: ScheduledJob[] = [
    {
      id: 1,
      name: 'Nightly Sync',
      task_name: 'dhis_sync_task',
      trigger_type: 'interval',
      schedule_config: { seconds: 3600 },
      timezone: 'UTC',
      enabled: true,
      next_run_time: '2026-10-23T00:00:00Z',
    },
  ];

  const mockTasks = ['dhis_sync_task', 'duckdb_mart_rebuild'];

  const mockExecutions: JobExecution[] = [
    {
      id: 101,
      status: 'success',
      started_at: '2026-10-22T10:00:00Z',
      finished_at: '2026-10-22T10:02:15Z',
    },
  ];

  beforeEach(async () => {
    mockSchedulerApi = {
      getTasks: vi.fn().mockReturnValue(of({ tasks: mockTasks })),
      getJobs: vi.fn().mockReturnValue(of({ jobs: mockJobs })),
      createJob: vi.fn(),
      pauseJob: vi.fn(),
      resumeJob: vi.fn(),
      deleteJob: vi.fn(),
      getJobExecutions: vi.fn().mockReturnValue(of({ executions: mockExecutions })),
    };
    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [SchedulerComponent],
      providers: [
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        { provide: SchedulerApiService, useValue: mockSchedulerApi },
        { provide: NzMessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SchedulerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load jobs and tasks on init', () => {
    expect(component).toBeTruthy();
    expect(mockSchedulerApi.getTasks).toHaveBeenCalled();
    expect(mockSchedulerApi.getJobs).toHaveBeenCalled();
    expect(component.jobs().length).toBe(1);
    expect(component.tasks().length).toBe(2);
  });

  it('should open create modal and create a new scheduled job', () => {
    component.openCreateModal();
    expect(component.createModalVisible()).toBe(true);

    component.jobNameControl.setValue('Daily Parquet Mart Refresh');
    component.selectedTaskControl.setValue('duckdb_mart_rebuild');
    component.triggerTypeControl.setValue('interval');
    component.intervalSecondsControl.setValue(7200);

    mockSchedulerApi.createJob.mockReturnValue(
      of({ message: 'Success', job: { id: 2 } as ScheduledJob })
    );

    component.submitCreateJob();

    expect(mockSchedulerApi.createJob).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Daily Parquet Mart Refresh',
        task_name: 'duckdb_mart_rebuild',
        trigger_type: 'interval',
        schedule_config: { seconds: 7200 },
      })
    );
    expect(mockMessageService.success).toHaveBeenCalled();
    expect(component.createModalVisible()).toBe(false);
  });

  it('should pause and resume a job', () => {
    const job = mockJobs[0];

    mockSchedulerApi.pauseJob.mockReturnValue(of({ message: 'Paused' }));
    component.pauseJob(job);
    expect(mockSchedulerApi.pauseJob).toHaveBeenCalledWith(1);
    expect(component.jobs()[0].enabled).toBe(false);

    mockSchedulerApi.resumeJob.mockReturnValue(of({ message: 'Resumed' }));
    component.resumeJob(job);
    expect(mockSchedulerApi.resumeJob).toHaveBeenCalledWith(1);
    expect(component.jobs()[0].enabled).toBe(true);
  });

  it('should delete a scheduled job', () => {
    mockSchedulerApi.deleteJob.mockReturnValue(of({ message: 'Deleted' }));

    component.deleteJob(1);

    expect(mockSchedulerApi.deleteJob).toHaveBeenCalledWith(1);
    expect(component.jobs().length).toBe(0);
    expect(mockMessageService.success).toHaveBeenCalledWith('Scheduled job deleted.');
  });

  it('should open executions drawer and load execution logs', () => {
    const job = mockJobs[0];

    component.openExecutions(job);

    expect(component.executionsDrawerVisible()).toBe(true);
    expect(component.selectedJob()).toBe(job);
    expect(mockSchedulerApi.getJobExecutions).toHaveBeenCalledWith(1);
    expect(component.executions().length).toBe(1);
    expect(component.executions()[0].status).toBe('success');
  });

  it('should compute responsive drawer width', () => {
    expect(component.drawerWidth()).toBeTruthy();
    expect(typeof component.drawerWidth()).toBe('string');
  });

  it('should format json and schedule config properly', () => {
    expect(component.formatJson({ ok: true })).toBe('{\n  "ok": true\n}');
    expect(component.formatJson(null)).toBe('');
    expect(component.formatScheduleConfig({ seconds: 300 })).toBe('Every 300s');
    expect(component.formatScheduleConfig({ cron: '0 0 * * *' })).toBe('Cron: 0 0 * * *');
  });
});
