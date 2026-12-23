import { requestWithSessionGuard } from './client';
import type {
  CatalogSortOption,
  CertificateSummary,
  Enrollment,
  LaravelPaginatedResponse,
  PublicCourse,
} from '@/types/models';

export interface CatalogQueryParams {
  page?: number;
  search?: string;
  sort?: CatalogSortOption;
}

export const coursesService = {
  async getPublicCourses(
    params: CatalogQueryParams = {}
  ): Promise<LaravelPaginatedResponse<PublicCourse>> {
    const query: Record<string, unknown> = {
      page: params.page ?? 1,
    };
    if (params.search?.trim()) {
      query.search = params.search.trim();
    }
    if (params.sort) {
      query.sort = params.sort;
    }

    return requestWithSessionGuard<LaravelPaginatedResponse<PublicCourse>>({
      method: 'GET',
      url: '/public/courses',
      params: query,
    });
  },

  async getPublicCourseBySlug(slug: string): Promise<PublicCourse> {
    return requestWithSessionGuard<PublicCourse>({
      method: 'GET',
      url: `/public/courses/${encodeURIComponent(slug)}`,
    });
  },

  async getMyEnrollments(): Promise<Enrollment[]> {
    const res = await requestWithSessionGuard<{ data: Enrollment[] }>({
      method: 'GET',
      url: '/my/enrollments',
    });
    return res.data ?? [];
  },

  async enrollInCourse(courseId: number, userId: number): Promise<Enrollment> {
    const res = await requestWithSessionGuard<{ data: Enrollment }>({
      method: 'POST',
      url: `/courses/${courseId}/enroll`,
      data: { user_id: userId },
    });
    return res.data;
  },

  async unenroll(enrollmentId: number): Promise<{ message: string }> {
    return requestWithSessionGuard<{ message: string }>({
      method: 'DELETE',
      url: `/enrollments/${enrollmentId}`,
    });
  },

  async getMyCertificates(): Promise<CertificateSummary[]> {
    const res = await requestWithSessionGuard<{ data: CertificateSummary[] }>({
      method: 'GET',
      url: '/certificates/mine',
    });
    return res.data ?? [];
  },
};
