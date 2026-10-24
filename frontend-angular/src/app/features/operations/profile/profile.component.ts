import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AuthService } from '../../../core/auth/auth-service/auth.service';
import { UserToken } from '../../../core/auth/auth.models';

const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('newPassword');
  const confirmPassword = control.get('confirmPassword');
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
};

@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    NzTabsModule,
    NzCardModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzTableModule,
    NzPopconfirmModule,
    NzModalModule,
    NzAlertModule,
    NzIconModule,
    NzTagModule,
    NzTooltipModule,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly message = inject(NzMessageService);

  readonly currentUser = this.authService.currentUser;
  activeTabIndex = 0;

  // Profile Form state
  readonly profileLoading = signal(false);
  readonly profileSuccessMessage = signal<string | null>(null);
  readonly profileErrorMessage = signal<string | null>(null);
  profileForm!: FormGroup;

  // Password Form state
  readonly passwordLoading = signal(false);
  readonly passwordSuccessMessage = signal<string | null>(null);
  readonly passwordErrorMessage = signal<string | null>(null);
  passwordForm!: FormGroup;

  // Tokens state
  readonly tokens = signal<UserToken[]>([]);
  readonly tokensLoading = signal(false);
  readonly isCreateTokenModalOpen = signal(false);
  readonly creatingToken = signal(false);
  readonly newTokenName = signal('');
  readonly newlyCreatedToken = signal<UserToken | null>(null);
  readonly copiedTokenId = signal<number | string | null>(null);

  dismissNewTokenBanner(): void {
    this.newlyCreatedToken.set(null);
  }

  formatDate(dateStr?: string | null): string {
    if (!dateStr) return 'Recently Created';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }

  formatTokenDisplay(token: string): string {
    if (!token) return '••••••••';
    if (token.length <= 16) return token;
    return `${token.slice(0, 8)}••••••••••••${token.slice(-6)}`;
  }

  ngOnInit(): void {
    const user = this.currentUser();

    this.profileForm = this.fb.group({
      first_name: [user?.firstName || ''],
      last_name: [user?.lastName || ''],
      email: [user?.email || '', [Validators.required, Validators.email]],
    });

    this.passwordForm = this.fb.group(
      {
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: passwordsMatchValidator }
    );

    this.loadTokens();
  }

  getUserInitials(): string {
    const user = this.currentUser();
    if (!user) return 'US';
    const f = user.firstName ? user.firstName.charAt(0).toUpperCase() : '';
    const l = user.lastName ? user.lastName.charAt(0).toUpperCase() : '';
    return f + l || (user.username ? user.username.charAt(0).toUpperCase() : 'U');
  }

  onSaveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.profileLoading.set(true);
    this.profileSuccessMessage.set(null);
    this.profileErrorMessage.set(null);

    this.authService.updateProfile(this.profileForm.value).subscribe({
      next: (res) => {
        this.profileLoading.set(false);
        this.profileSuccessMessage.set(res.message || 'Profile updated successfully.');
      },
      error: (err) => {
        this.profileLoading.set(false);
        this.profileErrorMessage.set(err.error?.message || 'Failed to update profile details.');
      },
    });
  }

  onChangePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.passwordLoading.set(true);
    this.passwordSuccessMessage.set(null);
    this.passwordErrorMessage.set(null);

    this.authService.changePassword(this.passwordForm.value).subscribe({
      next: (res) => {
        this.passwordLoading.set(false);
        this.passwordSuccessMessage.set(res?.message || 'Password changed successfully.');
        this.passwordForm.reset();
      },
      error: (err) => {
        this.passwordLoading.set(false);
        this.passwordErrorMessage.set(err.error?.message || 'Failed to change password.');
      },
    });
  }

  loadTokens(): void {
    this.tokensLoading.set(true);
    this.authService.getUserTokens().subscribe({
      next: (items) => {
        this.tokens.set(items);
        this.tokensLoading.set(false);
      },
      error: () => {
        this.tokensLoading.set(false);
      },
    });
  }

  onCreateToken(): void {
    const name = this.newTokenName().trim();
    if (!name) return;

    this.creatingToken.set(true);
    this.authService.createUserToken({ name }).subscribe({
      next: (res) => {
        this.creatingToken.set(false);
        this.isCreateTokenModalOpen.set(false);
        this.newTokenName.set('');
        this.newlyCreatedToken.set(res);
        this.message.success('API Token created successfully.');
        this.loadTokens();
      },
      error: () => {
        this.creatingToken.set(false);
        this.message.error('Failed to generate token.');
      },
    });
  }

  onDeleteToken(id: number): void {
    this.authService.deleteUserToken(id).subscribe({
      next: () => {
        this.message.success('Token revoked.');
        if (this.newlyCreatedToken()?.id === id) {
          this.newlyCreatedToken.set(null);
        }
        this.loadTokens();
      },
      error: () => {
        this.message.error('Failed to revoke token.');
      },
    });
  }

  copyToken(token: string, id?: number | string): void {
    if (!token) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(token);
    }
    if (id !== undefined) {
      this.copiedTokenId.set(id);
      setTimeout(() => {
        if (this.copiedTokenId() === id) {
          this.copiedTokenId.set(null);
        }
      }, 2000);
    }
    this.message.success('Token copied to clipboard.');
  }
}
