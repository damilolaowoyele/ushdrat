import { inject, Injectable, Injector } from '@angular/core';
import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BaseQueryParams,
  CreateScheduledJobPayload,
  JobExecution,
  PaginatedResponse,
  ScheduledJob,
  Team,
  TeamUser,
  TeamUserInvite
} from '../../api/models';
import { buildHttpParams } from '../../api/query-params.util';

@Injectable({
  providedIn: 'root'
})
export class SchedulerApiService {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  // ---------------------------------------------------------------------------
  // APScheduler Tasks & Jobs
  // ---------------------------------------------------------------------------

  /**
   * Lists available background task handlers registered in APScheduler.
   * Endpoint: GET /api/v1/scheduler/tasks
   */
  getTasks(): Observable<{ tasks: string[] }> {
    return this.http.get<{ tasks: string[] }>('/api/v1/scheduler/tasks');
  }

  /**
   * Lists all configured scheduled jobs.
   * Endpoint: GET /api/v1/scheduler/jobs
   */
  getJobs(): Observable<{ jobs: ScheduledJob[] }> {
    return this.http.get<{ jobs: ScheduledJob[] }>('/api/v1/scheduler/jobs');
  }

  /**
   * Creates a new scheduled background job.
   * Endpoint: POST /api/v1/scheduler/jobs
   */
  createJob(
    payload: CreateScheduledJobPayload
  ): Observable<{ message: string; job: ScheduledJob }> {
    return this.http.post<{ message: string; job: ScheduledJob }>(
      '/api/v1/scheduler/jobs',
      payload
    );
  }

  /**
   * Pauses an active scheduled job.
   * Endpoint: POST /api/v1/scheduler/jobs/<id>/pause
   */
  pauseJob(id: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`/api/v1/scheduler/jobs/${id}/pause`, {});
  }

  /**
   * Resumes a paused scheduled job.
   * Endpoint: POST /api/v1/scheduler/jobs/<id>/resume
   */
  resumeJob(id: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`/api/v1/scheduler/jobs/${id}/resume`, {});
  }

  /**
   * Removes a scheduled job from the database and scheduler engine.
   * Endpoint: DELETE /api/v1/scheduler/jobs/<id>
   */
  deleteJob(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`/api/v1/scheduler/jobs/${id}`);
  }

  /**
   * Retrieves historical execution records and error logs for a scheduled job.
   * Endpoint: GET /api/v1/scheduler/jobs/<id>/executions
   */
  getJobExecutions(id: number): Observable<{ executions: JobExecution[] }> {
    return this.http.get<{ executions: JobExecution[] }>(
      `/api/v1/scheduler/jobs/${id}/executions`
    );
  }

  // ---------------------------------------------------------------------------
  // Teams & Team Invites
  // ---------------------------------------------------------------------------

  getTeams(params?: BaseQueryParams): Observable<PaginatedResponse<Team>> {
    return this.http.get<PaginatedResponse<Team>>('/api/v1/teams', {
      params: buildHttpParams(params)
    });
  }

  getTeamById(id: number): Observable<Team> {
    return this.http.get<Team>(`/api/v1/teams/${id}`);
  }

  createTeam(payload: Partial<Team>): Observable<Team> {
    return this.http.post<Team>('/api/v1/teams', payload);
  }

  updateTeam(id: number, payload: Partial<Team>): Observable<Team> {
    return this.http.put<Team>(`/api/v1/teams/${id}`, payload);
  }

  deleteTeam(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/teams/${id}`);
  }

  getTeamUsers(teamId?: number): Observable<PaginatedResponse<TeamUser>> {
    const params = teamId ? buildHttpParams({ filter: `team_id:${teamId}` }) : undefined;
    return this.http.get<PaginatedResponse<TeamUser>>('/api/v1/team_users', { params });
  }

  createTeamInvite(payload: {
    team_id: number;
    email: string;
    user_role?: number;
  }): Observable<TeamUserInvite> {
    return this.http.post<TeamUserInvite>('/api/v1/team_user_invites', payload);
  }

  // ---------------------------------------------------------------------------
  // Reactive Signal Resources
  // ---------------------------------------------------------------------------

  /**
   * Creates an httpResource tracking all scheduled jobs.
   */
  scheduledJobsResource(): HttpResourceRef<{ jobs: ScheduledJob[] } | undefined> {
    return httpResource<{ jobs: ScheduledJob[] }>(() => '/api/v1/scheduler/jobs', {
      injector: this.injector
    });
  }
}
