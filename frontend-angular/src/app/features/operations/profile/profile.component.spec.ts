import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { NzMessageService } from 'ng-zorro-antd/message';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { signal } from '@angular/core';

import { ProfileComponent } from './profile.component';
import { AuthService } from '../../../core/auth/auth-service/auth.service';
import { APP_ICONS } from '../../../core/icons';
import { User, UserToken } from '../../../core/auth/auth.models';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let mockAuthService: {
    currentUser: ReturnType<typeof signal<User | null>>;
    updateProfile: ReturnType<typeof vi.fn>;
    changePassword: ReturnType<typeof vi.fn>;
    getUserTokens: ReturnType<typeof vi.fn>;
    createUserToken: ReturnType<typeof vi.fn>;
    deleteUserToken: ReturnType<typeof vi.fn>;
  };
  let mockMessageService: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    warning: ReturnType<typeof vi.fn>;
  };

  const mockUser: User = {
    id: 1,
    username: 'admin@health.gov.ng',
    email: 'admin@health.gov.ng',
    firstName: 'System',
    lastName: 'Admin',
    roles: [{ id: 1, name: 'admin' }],
    locked: false,
  };

  const mockTokens: UserToken[] = [
    {
      id: 10,
      token: 'tok-abc-123',
      name: 'CI/CD Pipeline',
      created_at: '2026-10-22T10:00:00Z',
    },
  ];

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal<User | null>(mockUser),
      updateProfile: vi.fn().mockReturnValue(of({ message: 'Profile updated' })),
      changePassword: vi.fn().mockReturnValue(of({ message: 'Password changed' })),
      getUserTokens: vi.fn().mockReturnValue(of(mockTokens)),
      createUserToken: vi.fn().mockReturnValue(of({ token: 'new-tok-456' })),
      deleteUserToken: vi.fn().mockReturnValue(of(undefined)),
    };

    mockMessageService = {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideNoopAnimations(),
        provideNzIcons(APP_ICONS),
        { provide: AuthService, useValue: mockAuthService },
        { provide: NzMessageService, useValue: mockMessageService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and initialize profile form with current user data', () => {
    expect(component).toBeTruthy();
    expect(component.profileForm.get('first_name')?.value).toBe('System');
    expect(component.profileForm.get('last_name')?.value).toBe('Admin');
    expect(component.profileForm.get('email')?.value).toBe('admin@health.gov.ng');
    expect(mockAuthService.getUserTokens).toHaveBeenCalled();
    expect(component.tokens().length).toBe(1);
  });

  it('should submit profile updates via authService.updateProfile', () => {
    component.profileForm.patchValue({
      first_name: 'Lead',
      last_name: 'Architect',
      email: 'lead@health.gov.ng',
    });

    component.onSaveProfile();

    expect(mockAuthService.updateProfile).toHaveBeenCalledWith({
      first_name: 'Lead',
      last_name: 'Architect',
      email: 'lead@health.gov.ng',
    });
    expect(component.profileSuccessMessage()).toBe('Profile updated');
  });

  it('should submit password change via authService.changePassword', () => {
    component.passwordForm.setValue({
      newPassword: 'newSecretPassword123',
      confirmPassword: 'newSecretPassword123',
    });

    component.onChangePassword();

    expect(mockAuthService.changePassword).toHaveBeenCalledWith({
      newPassword: 'newSecretPassword123',
      confirmPassword: 'newSecretPassword123',
    });
    expect(component.passwordSuccessMessage()).toBe('Password changed');
  });

  it('should create and revoke user API tokens', () => {
    component.newTokenName.set('Grafana Exporter');
    component.onCreateToken();

    expect(mockAuthService.createUserToken).toHaveBeenCalledWith({ name: 'Grafana Exporter' });
    expect(mockMessageService.success).toHaveBeenCalledWith('API Token created successfully.');
    expect(component.newlyCreatedToken()).toEqual({ token: 'new-tok-456' });

    component.dismissNewTokenBanner();
    expect(component.newlyCreatedToken()).toBeNull();

    component.onDeleteToken(10);
    expect(mockAuthService.deleteUserToken).toHaveBeenCalledWith(10);
    expect(mockMessageService.success).toHaveBeenCalledWith('Token revoked.');
  });

  it('should format token strings and dates correctly', () => {
    expect(component.formatTokenDisplay('1234567890abcdef123456')).toBe('12345678••••••••••••123456');
    expect(component.formatTokenDisplay('')).toBe('••••••••');
    expect(component.formatTokenDisplay('short-token')).toBe('short-token');

    expect(component.formatDate(null)).toBe('Recently Created');
    expect(component.formatDate('2026-10-24T12:00:00Z')).toContain('2026');
  });

  it('should copy token and provide feedback', () => {
    component.copyToken('test-token-string', 'token-1');
    expect(component.copiedTokenId()).toBe('token-1');
    expect(mockMessageService.success).toHaveBeenCalledWith('Token copied to clipboard.');
  });
});

