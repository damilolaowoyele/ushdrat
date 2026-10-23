import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { Team, TeamUser } from '../../../core/api/models';
import { SchedulerApiService } from '../../../core/services/scheduler-api-service/scheduler-api.service';

@Component({
  selector: 'app-teams',
  imports: [
    ReactiveFormsModule,
    NzCardModule,
    NzIconModule,
    NzTagModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzModalModule,
    NzPopconfirmModule,
    NzEmptyModule,
    NzSpinModule,
    NzTableModule,
    NzBadgeModule,
  ],
  templateUrl: './teams.component.html',
  styleUrl: './teams.component.css',
})
export class TeamsComponent implements OnInit {
  private readonly schedulerApi = inject(SchedulerApiService);
  private readonly message = inject(NzMessageService);

  readonly loading = signal<boolean>(false);
  readonly savingTeam = signal<boolean>(false);
  readonly savingInvite = signal<boolean>(false);
  readonly loadingTeamUsers = signal<boolean>(false);

  readonly teams = signal<Team[]>([]);
  readonly selectedTeam = signal<Team | null>(null);
  readonly teamUsers = signal<TeamUser[]>([]);

  // Modals
  readonly createTeamModalVisible = signal<boolean>(false);
  readonly inviteModalVisible = signal<boolean>(false);

  // Forms
  readonly teamNameControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2)],
  });
  readonly teamSlugControl = new FormControl<string>('', { nonNullable: true });

  readonly inviteEmailControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  readonly inviteRoleControl = new FormControl<number>(1, { nonNullable: true });

  ngOnInit(): void {
    this.loadTeams();
  }

  loadTeams(): void {
    this.loading.set(true);
    this.schedulerApi.getTeams().subscribe({
      next: (res) => {
        const items = Array.isArray(res)
          ? res
          : res.items || ((res as unknown as { data?: Team[] }).data ?? []);
        this.teams.set(items);
        this.loading.set(false);

        if (items.length > 0 && !this.selectedTeam()) {
          this.selectTeam(items[0]);
        }
      },
      error: () => {
        this.loading.set(false);
        this.message.error('Failed to load teams.');
      },
    });
  }

  selectTeam(team: Team): void {
    this.selectedTeam.set(team);
    this.loadTeamUsers(team.id);
  }

  loadTeamUsers(teamId: number): void {
    this.loadingTeamUsers.set(true);
    this.schedulerApi.getTeamUsers(teamId).subscribe({
      next: (res) => {
        const users = Array.isArray(res)
          ? res
          : res.items || ((res as unknown as { data?: TeamUser[] }).data ?? []);
        this.teamUsers.set(users);
        this.loadingTeamUsers.set(false);
      },
      error: () => {
        this.loadingTeamUsers.set(false);
        this.message.error('Failed to load team members.');
      },
    });
  }

  openCreateTeamModal(): void {
    this.teamNameControl.reset('');
    this.teamSlugControl.reset('');
    this.createTeamModalVisible.set(true);
  }

  closeCreateTeamModal(): void {
    this.createTeamModalVisible.set(false);
  }

  submitCreateTeam(): void {
    if (this.teamNameControl.invalid) {
      this.teamNameControl.markAsTouched();
      return;
    }

    const payload: Partial<Team> = {
      name: this.teamNameControl.value.trim(),
      slug: this.teamSlugControl.value.trim() || undefined,
      active: true,
    };

    this.savingTeam.set(true);
    this.schedulerApi.createTeam(payload).subscribe({
      next: (created) => {
        this.savingTeam.set(false);
        this.createTeamModalVisible.set(false);
        this.message.success('Team created successfully.');
        this.loadTeams();
        this.selectTeam(created);
      },
      error: () => {
        this.savingTeam.set(false);
        this.message.error('Failed to create team.');
      },
    });
  }

  deleteTeam(id: number): void {
    this.schedulerApi.deleteTeam(id).subscribe({
      next: () => {
        this.message.success('Team deleted.');
        this.teams.update((list) => list.filter((t) => t.id !== id));
        if (this.selectedTeam()?.id === id) {
          const remaining = this.teams();
          if (remaining.length > 0) {
            this.selectTeam(remaining[0]);
          } else {
            this.selectedTeam.set(null);
            this.teamUsers.set([]);
          }
        }
      },
      error: () => {
        this.message.error('Failed to delete team.');
      },
    });
  }

  openInviteModal(): void {
    this.inviteEmailControl.reset('');
    this.inviteRoleControl.reset(1);
    this.inviteModalVisible.set(true);
  }

  closeInviteModal(): void {
    this.inviteModalVisible.set(false);
  }

  submitInvite(): void {
    const currentTeam = this.selectedTeam();
    if (!currentTeam) return;

    if (this.inviteEmailControl.invalid) {
      this.inviteEmailControl.markAsTouched();
      return;
    }

    const payload = {
      team_id: currentTeam.id,
      email: this.inviteEmailControl.value.trim(),
      user_role: this.inviteRoleControl.value,
    };

    this.savingInvite.set(true);
    this.schedulerApi.createTeamInvite(payload).subscribe({
      next: () => {
        this.savingInvite.set(false);
        this.inviteModalVisible.set(false);
        this.message.success(
          `Invitation sent to ${this.inviteEmailControl.value}.`
        );
      },
      error: () => {
        this.savingInvite.set(false);
        this.message.error('Failed to send team invitation.');
      },
    });
  }

  getRoleBadge(roleId: number | undefined): { label: string; class: string } {
    switch (roleId) {
      case 3:
        return { label: 'Administrator', class: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 2:
        return { label: 'Supervisor / Editor', class: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      default:
        return { label: 'Member / Analyst', class: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  }
}
