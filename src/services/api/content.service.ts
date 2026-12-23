import { requestWithSessionGuard } from './client';
import type { BlogPost, LaravelPaginatedResponse } from '@/types/models';

export interface ContactFormPayload {
  first_name: string;
  last_name?: string;
  email: string;
  company_name?: string;
  phone_number?: string;
  dot_number?: string;
  message?: string;
}

export const contentService = {
  async getPosts(page = 1): Promise<LaravelPaginatedResponse<BlogPost>> {
    return requestWithSessionGuard<LaravelPaginatedResponse<BlogPost>>({
      method: 'GET',
      url: '/public/posts',
      params: { page },
    });
  },

  async getPageOrPost(slug: string, type?: 'post' | 'page'): Promise<BlogPost> {
    const res = await requestWithSessionGuard<{ data: BlogPost }>({
      method: 'GET',
      url: `/public/pages/${encodeURIComponent(slug)}`,
      params: type ? { type } : undefined,
    });
    return res.data;
  },

  async submitContact(payload: ContactFormPayload): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'POST',
      url: '/public/contact',
      data: payload,
    });
  },
};
