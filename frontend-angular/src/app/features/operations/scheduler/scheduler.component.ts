import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { CreateScheduledJobPayload, JobExecution, ScheduledJob } from '../../../core/api/models';
import { SchedulerApiService } from '../../../core/services/scheduler-api-service/scheduler-api.service';

@Component({
  selector: 'app-scheduler',
  imports: [
    ReactiveFormsModule,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzInputModule,
    NzInputNumberModule,
    NzSelectModule,
    NzModalModule,
    NzDrawerModule,
    NzTableModule,
    NzPopconfirmModule,
    NzEmptyModule,
    NzSpinModule,
    NzBadgeModule,
    NzTooltipModule,
    NzRadioModule,
  ],
  templateUrl: './scheduler.component.html',
  styleUrl: './scheduler.component.css',
})
export class SchedulerComponent implements OnInit {
  private readonly schedulerApi = inject(SchedulerApiService);
  private readonly message = inject(NzMessageService);

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly jobs = signal<ScheduledJob[]>([]);
  readonly tasks = signal<string[]>([]);

  readonly activeJobsCount = computed(() => this.jobs().filter((j) => j.enabled).length);
  readonly pausedJobsCount = computed(() => this.jobs().filter((j) => !j.enabled).length);

  // Create Job Modal
  readonly createModalVisible = signal<boolean>(false);
  readonly jobNameControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  });
  readonly selectedTaskControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  readonly triggerTypeControl = new FormControl<'interval' | 'cron'>('interval', {
    nonNullable: true,
  });
  readonly intervalSecondsControl = new FormControl<number>(3600, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(10)],
  });
  readonly cronExpressionControl = new FormControl<string>('0 0 * * *', {
    nonNullable: true,
  });
  readonly timezoneControl = new FormControl<string>('UTC', { nonNullable: true });

  // Execution History Drawer
  readonly executionsDrawerVisible = signal<boolean>(false);
  readonly loadingExecutions = signal<boolean>(false);
  readonly selectedJob = signal<ScheduledJob | null>(null);
  readonly executions = signal<JobExecution[]>([]);
  readonly drawerWidth = computed(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      return '100vw';
    }
    return 'min(560px, 100vw)';
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);

    this.schedulerApi.getTasks().subscribe({
      next: (res) => this.tasks.set(res?.tasks || []),
    });

    this.schedulerApi.getJobs().subscribe({
      next: (res) => {
        this.jobs.set(res?.jobs || []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.message.error('Failed to load scheduled jobs.');
      },
    });
  }

  openCreateModal(): void {
    this.jobNameControl.reset('');
    this.selectedTaskControl.reset(this.tasks()[0] || '');
    this.triggerTypeControl.reset('interval');
    this.intervalSecondsControl.reset(3600);
    this.cronExpressionControl.reset('0 0 * * *');
    this.timezoneControl.reset('UTC');
    this.createModalVisible.set(true);
  }

  quickScheduleTask(task: string): void {
    this.openCreateModal();
    this.selectedTaskControl.setValue(task);
    const readable = task.replace(/_/g, ' ');
    this.jobNameControl.setValue(`Scheduled ${readable.charAt(0).toUpperCase() + readable.slice(1)}`);
  }

  closeCreateModal(): void {
    this.createModalVisible.set(false);
  }

  submitCreateJob(): void {
    if (this.jobNameControl.invalid || this.selectedTaskControl.invalid) {
      this.jobNameControl.markAsTouched();
      this.selectedTaskControl.markAsTouched();
      return;
    }

    const triggerType = this.triggerTypeControl.value;
    const scheduleConfig =
      triggerType === 'interval'
        ? { seconds: this.intervalSecondsControl.value }
        : { cron: this.cronExpressionControl.value.trim() };

    const payload: CreateScheduledJobPayload = {
      name: this.jobNameControl.value.trim(),
      task_name: this.selectedTaskControl.value,
      trigger_type: triggerType,
      schedule_config: scheduleConfig,
      timezone: this.timezoneControl.value,
    };

    this.saving.set(true);
    this.schedulerApi.createJob(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.createModalVisible.set(false);
        this.message.success('Scheduled job created successfully.');
        this.loadData();
      },
      error: () => {
        this.saving.set(false);
        this.message.error('Failed to create scheduled job.');
      },
    });
  }

  pauseJob(job: ScheduledJob): void {
    this.schedulerApi.pauseJob(job.id).subscribe({
      next: () => {
        this.message.success(`Job "${job.name}" paused.`);
        this.jobs.update((list) =>
          list.map((j) => (j.id === job.id ? { ...j, enabled: false } : j))
        );
      },
      error: () => {
        this.message.error('Failed to pause job.');
      },
    });
  }

  resumeJob(job: ScheduledJob): void {
    this.schedulerApi.resumeJob(job.id).subscribe({
      next: () => {
        this.message.success(`Job "${job.name}" resumed.`);
        this.jobs.update((list) =>
          list.map((j) => (j.id === job.id ? { ...j, enabled: true } : j))
        );
      },
      error: () => {
        this.message.error('Failed to resume job.');
      },
    });
  }

  deleteJob(id: number): void {
    this.schedulerApi.deleteJob(id).subscribe({
      next: () => {
        this.message.success('Scheduled job deleted.');
        this.jobs.update((list) => list.filter((j) => j.id !== id));
      },
      error: () => {
        this.message.error('Failed to delete scheduled job.');
      },
    });
  }

  openExecutions(job: ScheduledJob): void {
    this.selectedJob.set(job);
    this.executionsDrawerVisible.set(true);
    this.loadingExecutions.set(true);
    this.executions.set([]);

    this.schedulerApi.getJobExecutions(job.id).subscribe({
      next: (res) => {
        this.executions.set(res?.executions || []);
        this.loadingExecutions.set(false);
      },
      error: () => {
        this.loadingExecutions.set(false);
        this.message.error('Failed to load execution logs for this job.');
      },
    });
  }

  closeExecutions(): void {
    this.executionsDrawerVisible.set(false);
  }

  formatScheduleConfig(config: Record<string, unknown> | undefined): string {
    if (!config) return '-';
    if (config['seconds']) return `Every ${config['seconds']}s`;
    if (config['cron']) return `Cron: ${config['cron']}`;
    return JSON.stringify(config);
  }

  formatJson(val: unknown): string {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val;
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
}
