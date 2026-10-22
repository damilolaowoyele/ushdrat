import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth-guard/auth.guard';
import { AuthShellComponent } from './layout/auth-shell/auth-shell.component';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  // Redirect root to workspace
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'workspace',
  },

  // Public Authentication Routes
  {
    path: 'auth',
    component: AuthShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login',
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent
          ),
      },
      {
        path: 'reset-password/:token',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component').then(
            (m) => m.ResetPasswordComponent
          ),
      },
    ],
  },

  // Authenticated Application Shell Routes
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'workspace',
        loadComponent: () =>
          import('./features/workspace/workspace-overview/workspace-overview.component').then(
            (m) => m.WorkspaceOverviewComponent
          ),
      },
      {
        path: 'datasets',
        loadComponent: () =>
          import('./features/datasets/dataset-catalog/dataset-catalog.component').then(
            (m) => m.DatasetCatalogComponent
          ),
      },
      {
        path: 'datasets/:slug',
        loadComponent: () =>
          import('./features/datasets/dataset-detail/dataset-detail.component').then(
            (m) => m.DatasetDetailComponent
          ),
      },

      // Ingestion routes
      {
        path: 'ingestion/file-upload',
        loadComponent: () =>
          import('./features/ingestion/file-upload/file-upload.component').then(
            (m) => m.FileUploadComponent
          ),
      },
      {
        path: 'ingestion/database',
        loadComponent: () =>
          import('./features/ingestion/database-import/database-import.component').then(
            (m) => m.DatabaseImportComponent
          ),
      },
      {
        path: 'ingestion/dhis2',
        loadComponent: () =>
          import('./features/ingestion/dhis2-sync/dhis2-sync.component').then(
            (m) => m.Dhis2SyncComponent
          ),
      },
      {
        path: 'ingestion/facility-mapping',
        loadComponent: () =>
          import('./features/ingestion/facility-mapping/facility-mapping.component').then(
            (m) => m.FacilityMappingComponent
          ),
      },
      {
        path: 'ingestion/harmonized-upload',
        loadComponent: () =>
          import('./features/ingestion/harmonized-upload/harmonized-upload.component').then(
            (m) => m.HarmonizedUploadComponent
          ),
      },

      // Analytics routes
      {
        path: 'analytics/charts',
        loadComponent: () =>
          import('./features/analytics/chart-studio/chart-studio.component').then(
            (m) => m.ChartStudioComponent
          ),
      },
      {
        path: 'analytics/charts/new',
        loadComponent: () =>
          import('./features/analytics/chart-studio/chart-studio.component').then(
            (m) => m.ChartStudioComponent
          ),
      },
      {
        path: 'analytics/charts/:id',
        loadComponent: () =>
          import('./features/analytics/chart-studio/chart-studio.component').then(
            (m) => m.ChartStudioComponent
          ),
      },
      {
        path: 'analytics/dashboards',
        loadComponent: () =>
          import('./features/analytics/dashboards/dashboards.component').then(
            (m) => m.DashboardsComponent
          ),
      },
      {
        path: 'analytics/dashboards/:id',
        loadComponent: () =>
          import('./features/analytics/dashboards/dashboards.component').then(
            (m) => m.DashboardsComponent
          ),
      },
      {
        path: 'analytics/indicators',
        loadComponent: () =>
          import('./features/analytics/indicators/indicators.component').then(
            (m) => m.IndicatorsComponent
          ),
      },
      {
        path: 'analytics/facility-mart',
        loadComponent: () =>
          import('./features/analytics/facility-mart/facility-mart.component').then(
            (m) => m.FacilityMartComponent
          ),
      },

      // Operations & Settings routes
      {
        path: 'operations/scheduler',
        loadComponent: () =>
          import('./features/operations/scheduler/scheduler.component').then(
            (m) => m.SchedulerComponent
          ),
      },
      {
        path: 'settings/teams',
        loadComponent: () =>
          import('./features/operations/teams/teams.component').then(
            (m) => m.TeamsComponent
          ),
      },
      {
        path: 'settings/profile',
        loadComponent: () =>
          import('./features/operations/profile/profile.component').then(
            (m) => m.ProfileComponent
          ),
      },
    ],
  },

  // Fallback
  {
    path: '**',
    redirectTo: 'workspace',
  },
];
