export type TriggerType = "date" | "interval" | "cron";

export type ExecutionStatus =
  | "pending"
  | "running"
  | "success"
  | "failed"
  | "skipped";

export interface ScheduledJob {
  id: number;
  name: string;
  task_name: string;
  trigger_type: TriggerType;
  schedule_config: Record<string, unknown>;
  arguments: Record<string, unknown>;
  timezone: string;
  enabled: boolean;
  next_run_time: string | null;
}

export interface JobExecution {
  id: number;
  status: ExecutionStatus;
  started_at: string | null;
  finished_at: string | null;
  error_message: string | null;
  result: Record<string, unknown> | null;
}

export interface CreateScheduledJob {
  name: string;
  task_name: string;
  trigger_type: TriggerType;
  schedule_config: Record<string, unknown>;
  arguments: Record<string, unknown>;
  timezone: string;
}