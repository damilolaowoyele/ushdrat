import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, tap } from 'rxjs';
import {
  AppInfo,
  ApiResponse,
  ChangePasswordRequest,
  CreateUserTokenRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  SignUpRequest,
  UpdateProfileRequest,
  User,
  UserToken,
} from '../auth.models';

const TOKEN_KEY = 'xaccessToken';
const USER_KEY = 'xuser';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly currentUser = signal<User | null>(this.readStoredUser());
  readonly token = signal<string | null>(this.readStoredToken());
  readonly isAuthenticated = computed(() => !!this.token() && !!this.currentUser());

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/login', credentials).pipe(
      tap((res) => {
        if (res && res.token && res.user) {
          this.setSession(res.token, res.user);
        }
      })
    );
  }

  signUp(data: SignUpRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>('/signUp', data);
  }

  logout(): Observable<string> {
    return this.http.post('/logout', {}, { responseType: 'text' }).pipe(
      tap(() => {
        this.clearSession();
      }),
      finalize(() => {
        this.clearSession();
        this.router.navigate(['/auth/login']);
      })
    );
  }

  forgotPassword(payload: ForgotPasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>('/forgot-password', payload);
  }

  resetPassword(payload: ResetPasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>('/reset-password', payload);
  }

  updateProfile(profile: UpdateProfileRequest): Observable<{ message: string; data: User }> {
    return this.http.post<{ message: string; data: User }>('/update-profile', profile).pipe(
      tap((res) => {
        if (res && res.data) {
          this.currentUser.set(res.data);
          this.persistUser(res.data);
        }
      })
    );
  }

  changePassword(passwords: ChangePasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>('/change-password', passwords);
  }

  getAppInfo(): Observable<AppInfo> {
    return this.http.get<AppInfo>('/api/app-info');
  }

  getUserTokens(): Observable<UserToken[]> {
    return this.http
      .get<{ total: number; page: number; items: UserToken[] } | UserToken[]>('/api/v1/user_tokens')
      .pipe(
        map((res) => {
          if (Array.isArray(res)) {
            return res;
          }
          return res.items || [];
        })
      );
  }

  createUserToken(request: CreateUserTokenRequest): Observable<UserToken> {
    return this.http.post<UserToken>('/api/v1/user_tokens', request);
  }

  deleteUserToken(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/user_tokens/${id}`);
  }

  setSession(token: string, user: User): void {
    this.token.set(token);
    this.currentUser.set(user);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }

  clearSession(): void {
    this.token.set(null);
    this.currentUser.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  private readStoredToken(): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const token = localStorage.getItem(TOKEN_KEY);
    return token && token !== 'bearerToken' ? token : null;
  }

  private readStoredUser(): User | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  private persistUser(user: User): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  }
}
