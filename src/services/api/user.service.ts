import { requestWithSessionGuard } from './client';
import type {
  TwoFactorSetup,
  TwoFactorStatus,
  UserProfile,
} from '@/types/models';

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
}

export interface ChangePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export const userService = {
  async getMe(): Promise<UserProfile> {
    return requestWithSessionGuard<UserProfile>({
      method: 'GET',
      url: '/me',
    });
  },

  async updateMe(payload: UpdateProfilePayload): Promise<UserProfile> {
    return requestWithSessionGuard<UserProfile>({
      method: 'PUT',
      url: '/me',
      data: payload,
    });
  },

  async updatePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'PUT',
      url: '/me/password',
      data: payload,
    });
  },

  async getTwoFactorStatus(): Promise<TwoFactorStatus> {
    return requestWithSessionGuard<TwoFactorStatus>({
      method: 'GET',
      url: '/me/two-factor',
    });
  },

  async startTwoFactorSetup(password: string): Promise<TwoFactorSetup> {
    return requestWithSessionGuard<TwoFactorSetup>({
      method: 'POST',
      url: '/me/two-factor',
      data: { password },
    });
  },

  async confirmTwoFactor(code: string): Promise<{ recovery_codes: string[] }> {
    return requestWithSessionGuard<{ recovery_codes: string[] }>({
      method: 'POST',
      url: '/me/two-factor/confirm',
      data: { code },
    });
  },

  async regenerateRecoveryCodes(password: string): Promise<{ recovery_codes: string[] }> {
    return requestWithSessionGuard<{ recovery_codes: string[] }>({
      method: 'POST',
      url: '/me/two-factor/recovery-codes',
      data: { password },
    });
  },

  async disableTwoFactor(password: string): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'DELETE',
      url: '/me/two-factor',
      data: { password },
    });
  },
};
