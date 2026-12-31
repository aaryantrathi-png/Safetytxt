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

export interface UploadPhotoResponse {
  profile_photo_url: string;
  user: UserProfile;
}

export interface RemovePhotoResponse {
  message: string;
  user: UserProfile;
}

export interface RegisterPushTokenPayload {
  token: string;
  platform: 'ios' | 'android';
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

  async uploadPhoto(file: {
    uri: string;
    name?: string;
    type?: string;
  }): Promise<UploadPhotoResponse> {
    const formData = new FormData();
    const uri = file.uri;
    const fileName = file.name || uri.split('/').pop() || 'profile-photo.jpg';
    const ext = fileName.split('.').pop()?.toLowerCase() || 'jpg';
    const mimeType =
      file.type || (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');

    formData.append('photo', {
      uri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob);

    return requestWithSessionGuard<UploadPhotoResponse>({
      method: 'POST',
      url: '/me/photo',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async removePhoto(): Promise<RemovePhotoResponse> {
    return requestWithSessionGuard<RemovePhotoResponse>({
      method: 'DELETE',
      url: '/me/photo',
    });
  },

  async registerPushToken(
    payload: RegisterPushTokenPayload
  ): Promise<{ message: string; id: number }> {
    return requestWithSessionGuard<{ message: string; id: number }>({
      method: 'POST',
      url: '/me/push-token',
      data: payload,
    });
  },

  async removePushToken(token: string): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'DELETE',
      url: '/me/push-token',
      data: { token },
    });
  },

  async deleteAccount(password: string): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'DELETE',
      url: '/me',
      data: { password },
    });
  },
};
