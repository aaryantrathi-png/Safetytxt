import { requestWithSessionGuard } from './client';
import type {
  LaravelPaginatedResponse,
  MembershipLevel,
  Order,
} from '@/types/models';

export interface CheckoutResponse {
  free?: boolean;
  order?: Order;
  checkout_url?: string;
}

export const membershipService = {
  async getOptions(): Promise<MembershipLevel[]> {
    const res = await requestWithSessionGuard<{ data: MembershipLevel[] }>({
      method: 'GET',
      url: '/membership-levels/options',
    });
    return res.data ?? [];
  },

  async checkout(levelId: number): Promise<CheckoutResponse> {
    return requestWithSessionGuard<CheckoutResponse>({
      method: 'POST',
      url: `/membership-levels/${levelId}/checkout`,
    });
  },

  async getMyOrders(page = 1): Promise<LaravelPaginatedResponse<Order>> {
    return requestWithSessionGuard<LaravelPaginatedResponse<Order>>({
      method: 'GET',
      url: '/my/orders',
      params: { page },
    });
  },

  async cancelMembership(): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'POST',
      url: '/membership/cancel',
    });
  },
};
