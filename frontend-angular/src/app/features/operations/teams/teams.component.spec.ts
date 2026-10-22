import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { TeamsComponent } from './teams.component';
import { SchedulerApiService } from '../../../core/services/scheduler-api-service/scheduler-api.service';
import { APP_ICONS } from '../../../core/icons';
import { PaginatedResponse, Team, TeamUser, TeamUserInvite } from '../../../core/api/models';

describe('TeamsComponent', () => {
  let component: TeamsComponent;
  let fixture: ComponentFixture<TeamsComponent>;
  let mockSchedulerApi: {
    getTeams: ReturnType<typeof vi.fn>;
    createTeam: ReturnType<typeof vi.fn>;
    deleteTeam: ReturnType<typeof vi.fn>;
    getTeamUsers: ReturnType<typeof vi.fn>;
    createTeamInvite: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockTeams: PaginatedResponse<Team> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 1,
        name: 'Maternal Health Analysts',
        slug: 'maternal-health',
        active: true,
      },
    ],
  };

  const mockTeamUsers: PaginatedResponse<TeamUser> = {
    total: 1,
    page: 1,
    items: [
      {
        id: 101,
        team_id: 1,
        user_id: 5,
        user_role: 1,
      },
    ],
  };

  beforeEach(async () => {
    mockSchedulerApi = {
      getTeams: vi.fn().mockReturnValue(of(mockTeams)),
      createTeam: vi.fn(),
      deleteTeam: vi.fn(),
      getTeamUsers: vi.fn().mockReturnValue(of(mockTeamUsers)),
      createTeamInvite: vi.fn(),
    };
    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [TeamsComponent],
      providers: [
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        { provide: SchedulerApiService, useValue: mockSchedulerApi },
        { provide: NzMessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TeamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load teams on init and select the first team', () => {
    expect(component).toBeTruthy();
    expect(mockSchedulerApi.getTeams).toHaveBeenCalled();
    expect(component.teams().length).toBe(1);
    expect(component.selectedTeam()?.id).toBe(1);
    expect(mockSchedulerApi.getTeamUsers).toHaveBeenCalledWith(1);
    expect(component.teamUsers().length).toBe(1);
  });

  it('should open create modal and create a new team', () => {
    component.openCreateTeamModal();
    expect(component.createTeamModalVisible()).toBe(true);

    component.teamNameControl.setValue('Immunization Surveillance');
    component.teamSlugControl.setValue('immu-surveillance');

    const createdTeam: Team = {
      id: 2,
      name: 'Immunization Surveillance',
      slug: 'immu-surveillance',
    };
    mockSchedulerApi.createTeam.mockReturnValue(of(createdTeam));

    component.submitCreateTeam();

    expect(mockSchedulerApi.createTeam).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Immunization Surveillance',
        slug: 'immu-surveillance',
      })
    );
    expect(mockMessageService.success).toHaveBeenCalled();
    expect(component.createTeamModalVisible()).toBe(false);
  });

  it('should delete a team', () => {
    mockSchedulerApi.deleteTeam.mockReturnValue(of(undefined));

    component.deleteTeam(1);

    expect(mockSchedulerApi.deleteTeam).toHaveBeenCalledWith(1);
    expect(component.teams().length).toBe(0);
    expect(mockMessageService.success).toHaveBeenCalledWith('Team deleted.');
  });

  it('should open invite modal and submit team user invite', () => {
    component.openInviteModal();
    expect(component.inviteModalVisible()).toBe(true);

    component.inviteEmailControl.setValue('user@example.com');
    component.inviteRoleControl.setValue(2);

    mockSchedulerApi.createTeamInvite.mockReturnValue(
      of({ id: 99, email: 'user@example.com' } as TeamUserInvite)
    );

    component.submitInvite();

    expect(mockSchedulerApi.createTeamInvite).toHaveBeenCalledWith({
      team_id: 1,
      email: 'user@example.com',
      user_role: 2,
    });
    expect(mockMessageService.success).toHaveBeenCalledWith(
      'Invitation sent to user@example.com.'
    );
    expect(component.inviteModalVisible()).toBe(false);
  });
});
