import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, beforeEach, afterEach, it, expect } from 'vitest';
import { SchedulerApiService } from './scheduler-api.service';
import {
  CreateScheduledJobPayload,
  JobExecution,
  PaginatedResponse,
  ScheduledJob,
  Team,
  TeamUserInvite
} from '../../api/models';

describe('SchedulerApiService', () => {
  let service: SchedulerApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SchedulerApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(SchedulerApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should GET /api/v1/scheduler/tasks', () => {
    service.getTasks().subscribe((res) => {
      expect(res.tasks).toContain('sync_dhis2_dataset');
    });

    const req = httpMock.expectOne('/api/v1/scheduler/tasks');
    expect(req.request.method).toBe('GET');
    req.flush({ tasks: ['sync_dhis2_dataset', 'cleanup_temp_files'] });
  });

  it('should GET /api/v1/scheduler/jobs', () => {
    const mockJobs: ScheduledJob[] = [
      {
        id: 1,
        name: 'Nightly Sync',
        task_name: 'sync_dhis2_dataset',
        trigger_type: 'cron',
        schedule_config: { hour: '2', minute: '0' },
        timezone: 'UTC',
        enabled: true
      }
    ];

    service.getJobs().subscribe((res) => {
      expect(res.jobs).toEqual(mockJobs);
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs');
    expect(req.request.method).toBe('GET');
    req.flush({ jobs: mockJobs });
  });

  it('should POST /api/v1/scheduler/jobs', () => {
    const payload: CreateScheduledJobPayload = {
      name: 'Hourly Ingestion',
      task_name: 'sync_dhis2_dataset',
      trigger_type: 'interval',
      schedule_config: { hours: 1 }
    };

    service.createJob(payload).subscribe((res) => {
      expect(res.job.name).toBe('Hourly Ingestion');
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({
      message: 'Scheduled job created',
      job: { id: 2, ...payload, timezone: 'UTC', enabled: true }
    });
  });

  it('should POST /api/v1/scheduler/jobs/:id/pause', () => {
    service.pauseJob(2).subscribe((res) => {
      expect(res.message).toBe('Job paused');
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs/2/pause');
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Job paused' });
  });

  it('should POST /api/v1/scheduler/jobs/:id/resume', () => {
    service.resumeJob(2).subscribe((res) => {
      expect(res.message).toBe('Job resumed');
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs/2/resume');
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Job resumed' });
  });

  it('should DELETE /api/v1/scheduler/jobs/:id', () => {
    service.deleteJob(2).subscribe((res) => {
      expect(res.message).toBe('Job deleted');
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs/2');
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Job deleted' });
  });

  it('should GET /api/v1/scheduler/jobs/:id/executions', () => {
    const mockExecutions: JobExecution[] = [
      {
        id: 101,
        status: 'success',
        started_at: '2026-10-22T02:00:00Z',
        finished_at: '2026-10-22T02:00:15Z',
        result: { records: 100 }
      }
    ];

    service.getJobExecutions(2).subscribe((res) => {
      expect(res.executions).toEqual(mockExecutions);
    });

    const req = httpMock.expectOne('/api/v1/scheduler/jobs/2/executions');
    expect(req.request.method).toBe('GET');
    req.flush({ executions: mockExecutions });
  });

  it('should handle Teams CRUD and team invites', () => {
    const mockTeams: PaginatedResponse<Team> = {
      total: 1,
      page: 1,
      items: [{ id: 1, name: 'Surveillance Unit' }]
    };

    service.getTeams().subscribe((res) => {
      expect(res).toEqual(mockTeams);
    });
    const listReq = httpMock.expectOne('/api/v1/teams');
    expect(listReq.request.method).toBe('GET');
    listReq.flush(mockTeams);

    service.getTeamById(1).subscribe();
    const getReq = httpMock.expectOne('/api/v1/teams/1');
    expect(getReq.request.method).toBe('GET');
    getReq.flush({ id: 1, name: 'Surveillance Unit' });

    service.createTeam({ name: 'Data Ops' }).subscribe();
    const createReq = httpMock.expectOne('/api/v1/teams');
    expect(createReq.request.method).toBe('POST');
    createReq.flush({ id: 2, name: 'Data Ops' });

    service.updateTeam(2, { name: 'Data Operations' }).subscribe();
    const updateReq = httpMock.expectOne('/api/v1/teams/2');
    expect(updateReq.request.method).toBe('PUT');
    updateReq.flush({ id: 2, name: 'Data Operations' });

    service.deleteTeam(2).subscribe();
    const delReq = httpMock.expectOne('/api/v1/teams/2');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);

    service.getTeamUsers(1).subscribe();
    const usersReq = httpMock.expectOne((r) => r.url === '/api/v1/team_users');
    expect(usersReq.request.method).toBe('GET');
    expect(usersReq.request.params.get('filter')).toBe('team_id:1');
    usersReq.flush({ total: 0, page: 1, items: [] });

    const invitePayload = { team_id: 1, email: 'analyst@fhi360.org' };
    const mockInvite: TeamUserInvite = { id: 10, ...invitePayload, token: 'tok_abc' };
    service.createTeamInvite(invitePayload).subscribe((res) => {
      expect(res.token).toBe('tok_abc');
    });
    const inviteReq = httpMock.expectOne('/api/v1/team_user_invites');
    expect(inviteReq.request.method).toBe('POST');
    inviteReq.flush(mockInvite);
  });

  it('should create reactive scheduledJobsResource', () => {
    const resource = service.scheduledJobsResource();
    expect(resource).toBeDefined();
    expect(typeof resource.status).toBe('function');
  });
});
