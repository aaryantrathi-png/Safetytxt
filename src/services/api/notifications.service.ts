import { requestWithSessionGuard } from './client';
import type { NotificationsResponse } from '@/types/models';

export const notificationsService = {
  async getNotifications(): Promise<NotificationsResponse> {
    return requestWithSessionGuard<NotificationsResponse>({
      method: 'GET',
      url: '/notifications',
    });
  },

  async markAsRead(notificationId: string): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'POST',
      url: `/notifications/${encodeURIComponent(notificationId)}/read`,
    });
  },

  async markAllAsRead(): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'POST',
      url: '/notifications/read-all',
    });
  },
};
