import { httpApi } from './http.api';
// import './mocks/auth.api.mock';
import { UserModel } from '../domain/UserModel';
import { User } from '../types/core';

export interface AuthData {
  email: string;
  password: string;
}

export interface SignUpRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organisation: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  password: string;
  confirmPassword: string;
  token: string;
}

export interface SecurityCodePayload {
  code: string;
}

export interface NewPasswordData {
  newPassword: string;
  confirmPassword: string;
  oldPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserModel;
}

export const login = (loginPayload: LoginRequest): Promise<LoginResponse> =>
  httpApi.post<LoginResponse>('login', { ...loginPayload }).then(({ data }: { data: LoginResponse }) => data);

export const signUp = (signUpData: SignUpRequest): Promise<undefined> =>
  httpApi.post<undefined>('signUp', { ...signUpData }).then(({ data }: { data: undefined }) => data);

export const forgotPassword = (resetPasswordPayload: ForgotPasswordRequest): Promise<undefined> =>
  httpApi.post<undefined>('forgot-password', { ...resetPasswordPayload }).then(({ data }: { data: undefined }) => data);

export const resetPassword = (resetPasswordPayload: ResetPasswordRequest): Promise<undefined> =>
  httpApi.post<undefined>('/reset-password', { ...resetPasswordPayload }).then(({ data }: { data: undefined }) => data);

export const verifySecurityCode = (securityCodePayload: SecurityCodePayload): Promise<undefined> =>
  httpApi.post<undefined>('verifySecurityCode', { ...securityCodePayload }).then(({ data }: { data: undefined }) => data);

export const setNewPassword = (newPasswordData: NewPasswordData): Promise<undefined> =>
  httpApi.post<undefined>('/change-password', { ...newPasswordData }).then(({ data }: { data: undefined }) => data);

export const logout = (): Promise<undefined> =>
  httpApi.post<undefined>('/logout').then(({ data }: { data: undefined }) => data);

export const updateProfile = (userInfo: User): Promise<undefined> =>
  httpApi.post<undefined>('/update-profile', { ...userInfo }).then(({ data }: { data: undefined }) => data);

