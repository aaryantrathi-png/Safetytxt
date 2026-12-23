import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  coursesService,
  type CatalogQueryParams,
} from '@/services/api/courses.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCertificates, setEnrollments } from '@/store/slices/learningSlice';
import type { PublicCourse } from '@/types/models';
import { queryKeys } from './queryKeys';

export function usePreviewCourses() {
  return useQuery({
    queryKey: queryKeys.previewCourses,
    queryFn: async () => {
      const res = await coursesService.getPublicCourses({ page: 1, sort: 'newest' });
      return res.data ?? [];
    },
  });
}

export function usePublicCourseCatalog(filters: Omit<CatalogQueryParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: queryKeys.publicCatalog(filters),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      coursesService.getPublicCourses({
        ...filters,
        page: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      const current = lastPage.meta?.current_page ?? lastPage.current_page ?? 1;
      const last = lastPage.meta?.last_page ?? lastPage.last_page ?? 1;
      return current < last ? current + 1 : undefined;
    },
    select: (data) => {
      const seen = new Set<number>();
      const items: PublicCourse[] = [];
      for (const page of data.pages) {
        for (const course of page.data ?? []) {
          if (!seen.has(course.id)) {
            seen.add(course.id);
            items.push(course);
          }
        }
      }
      return { pages: data.pages, items };
    },
  });
}

export function usePublicCourseDetail(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicCourse(slug),
    queryFn: () => coursesService.getPublicCourseBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useMyEnrollments() {
  const token = useAppSelector((s) => s.auth.token);
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.myEnrollments,
    queryFn: async () => {
      const enrollments = await coursesService.getMyEnrollments();
      dispatch(setEnrollments(enrollments));
      return enrollments;
    },
    enabled: Boolean(token),
  });
}

export function useEnrollInCourse() {
  const queryClient = useQueryClient();
  const userId = useAppSelector((s) => s.auth.user?.id);

  return useMutation({
    mutationFn: (courseId: number) => {
      if (!userId) throw new Error('Sign in required to enroll.');
      return coursesService.enrollInCourse(courseId, userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myEnrollments });
    },
  });
}

export function useUnenrollCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentId: number) => coursesService.unenroll(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myEnrollments });
    },
  });
}

export function useMyCertificates() {
  const token = useAppSelector((s) => s.auth.token);
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.myCertificates,
    queryFn: async () => {
      const certs = await coursesService.getMyCertificates();
      dispatch(setCertificates(certs));
      return certs;
    },
    enabled: Boolean(token),
  });
}
