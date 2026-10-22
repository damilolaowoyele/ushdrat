import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { WorkspaceApiService } from '../../../core/services/workspace-api-service/workspace-api.service';
import { AppInfoResponse, WorkspaceSummaryResponse } from '../../../core/api/models';

import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-workspace-overview',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzSkeletonModule,
    NzAlertModule,
    NzEmptyModule,
    NzDividerModule,
  ],
  templateUrl: './workspace-overview.component.html',
  styleUrl: './workspace-overview.component.css',
})
export class WorkspaceOverviewComponent implements OnInit {
  private readonly workspaceApi = inject(WorkspaceApiService);

  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly summary = signal<WorkspaceSummaryResponse | null>(null);
  readonly appInfo = signal<AppInfoResponse | null>(null);

  ngOnInit(): void {
    this.loadWorkspaceData();
  }

  loadWorkspaceData(): void {
    this.loading.set(true);
    this.error.set(null);

    this.workspaceApi.getAppInfo().subscribe({
      next: (info) => this.appInfo.set(info),
      error: () => {
        // App info is optional metadata, keep default if fails
      },
    });

    this.workspaceApi.getWorkspaceSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Unable to load workspace data. Please verify your connection.');
        this.loading.set(false);
      },
    });
  }
}
