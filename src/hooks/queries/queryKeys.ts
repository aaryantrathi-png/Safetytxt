import type { CatalogSortOption } from '@/types/models';

export const queryKeys = {
  previewCourses: ['courses', 'preview'] as const,
  publicCatalog: (params: { search?: string; sort?: CatalogSortOption }) =>
    ['courses', 'publicCatalog', params] as const,
  publicCourse: (slug: string) => ['courses', 'public', slug] as const,
  myEnrollments: ['courses', 'myEnrollments'] as const,
  myCertificates: ['certificates', 'mine'] as const,

  learnCurriculum: (slug: string) => ['learning', 'curriculum', slug] as const,
  lesson: (slug: string, lessonId: number) =>
    ['learning', 'lesson', slug, lessonId] as const,
  quizQuestions: (quizId: number) => ['learning', 'quizQuestions', quizId] as const,
  quizAttempts: (quizId: number) => ['learning', 'quizAttempts', quizId] as const,
  attemptDetail: (attemptId: number) => ['learning', 'attempt', attemptId] as const,

  me: ['user', 'me'] as const,
  twoFactor: ['user', 'twoFactor'] as const,

  membershipOptions: ['membership', 'options'] as const,
  myOrders: ['membership', 'orders'] as const,

  notifications: ['notifications'] as const,
  publicPosts: ['content', 'posts'] as const,
  publicPost: (slug: string) => ['content', 'post', slug] as const,
};
