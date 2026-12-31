import { apiClient } from './client';
import type { UserProfile } from '@/types/models';

export interface LoginPayload {
  email: string;
  password: string;
}

export type LoginResponse =
  | {
      two_factor_required?: false;
      user: UserProfile;
      token: string;
    }
  | {
      two_factor_required: true;
      challenge: string;
    };

export interface TwoFactorLoginPayload {
  challenge: string;
  code: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface AuthTokenResponse {
  user: UserProfile;
  token: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyPasswordOtpPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  password: string;
  password_confirmation: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/login', payload);
    return data;
  },

  async loginTwoFactor(payload: TwoFactorLoginPayload): Promise<AuthTokenResponse> {
    const { data } = await apiClient.post<AuthTokenResponse>('/login/2fa', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthTokenResponse> {
    const { data } = await apiClient.post<AuthTokenResponse>('/register', payload);
    return data;
  },

  async logout(): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/logout');
    return data;
  },

  async requestPasswordOtp(payload: ForgotPasswordPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/forgot-password', payload);
    return data;
  },

  async verifyPasswordOtp(
    payload: VerifyPasswordOtpPayload
  ): Promise<{ valid: boolean; message: string }> {
    const { data } = await apiClient.post<{ valid: boolean; message: string }>(
      '/forgot-password/verify',
      payload
    );
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/reset-password', payload);
    return data;
  },
};
