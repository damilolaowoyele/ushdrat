import { inject, Injectable, Injector } from '@angular/core';
import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppInfoResponse, WorkspaceSummaryResponse } from '../../api/models';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceApiService {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  /**
   * Fetches summary of current user's workspace (recent charts, datasets, dashboards).
   * Backend endpoint: GET /api/v1/workspaces
   */
  getWorkspaceSummary(): Observable<WorkspaceSummaryResponse> {
    return this.http.get<WorkspaceSummaryResponse>('/api/v1/workspaces');
  }

  /**
   * Fetches application metadata (name, version, description).
   * Backend endpoint: GET /api/app-info
   */
  getAppInfo(): Observable<AppInfoResponse> {
    return this.http.get<AppInfoResponse>('/api/app-info');
  }

  /**
   * Reactive httpResource factory for workspace summary.
   */
  workspaceSummaryResource(): HttpResourceRef<WorkspaceSummaryResponse | undefined> {
    return httpResource<WorkspaceSummaryResponse>(() => '/api/v1/workspaces', {
      injector: this.injector
    });
  }
}
