import { SavedChart, Dashboard } from './analytics.models';
import { Dataset } from './dataset.models';

export interface ScheduledJob {
  id: number;
  name: string;
  task_name: string;
  trigger_type: string;
  schedule_config: Record<string, unknown>;
  timezone: string;
  enabled: boolean;
  next_run_time?: string | null;
}

export interface CreateScheduledJobPayload {
  name: string;
  task_name: string;
  trigger_type: string;
  schedule_config: Record<string, unknown>;
  timezone?: string;
  arguments?: Record<string, unknown>;
}

export interface JobExecution {
  id: number;
  status: string;
  started_at?: string | null;
  finished_at?: string | null;
  error_message?: string | null;
  result?: Record<string, unknown> | null;
}

export interface WorkspaceSummaryResponse {
  charts: SavedChart[];
  datasets: Dataset[];
  queries: unknown[];
  dashboards: Dashboard[];
}

export interface AppInfoResponse {
  name: string;
  version: string;
  description: string;
}

export interface Team {
  id: number;
  name: string;
  organisation_id?: number;
  active?: boolean;
  slug?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
}

export interface TeamUser {
  id: number;
  team_id: number;
  user_id: number;
  active?: boolean;
  user_role?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TeamUserInvite {
  id: number;
  team_id: number;
  email: string;
  user_role?: number;
  token?: string;
  status?: number;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
}
