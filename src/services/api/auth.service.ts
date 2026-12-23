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
};
