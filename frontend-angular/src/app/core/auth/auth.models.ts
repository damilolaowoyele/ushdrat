export interface UserRole {
  id: number;
  name: string;
  description?: string;
}

export interface User {
  id: number;
  username: string | null;
  email: string | null;
  oauth_provider?: string | null;
  oauth_id?: string | null;
  firstName: string | null;
  lastName: string | null;
  roles: UserRole[];
  locked?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface SignUpRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  organisation?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword?: string;
}

export interface UpdateProfileRequest {
  first_name: string;
  last_name: string;
  email: string;
}

export interface ChangePasswordRequest {
  newPassword: string;
  confirmPassword: string;
  oldPassword?: string;
}

export interface UserToken {
  id: number;
  user_id?: number;
  token: string;
  name: string;
  created_at?: string;
  updated_at?: string;
  expires_at?: string;
}

export interface CreateUserTokenRequest {
  name: string;
}

export interface AppInfo {
  name: string;
  version: string;
  description: string;
}

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
}
