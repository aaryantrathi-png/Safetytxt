import { requestWithSessionGuard } from './client';
import type {
  LearnCurriculumResponse,
  LessonDetail,
  QuizAttempt,
  QuizQuestion,
} from '@/types/models';

export const learningService = {
  async getLearnCurriculum(slug: string): Promise<LearnCurriculumResponse> {
    return requestWithSessionGuard<LearnCurriculumResponse>({
      method: 'GET',
      url: `/learn/${encodeURIComponent(slug)}`,
    });
  },

  async getLesson(slug: string, lessonId: number): Promise<LessonDetail> {
    return requestWithSessionGuard<LessonDetail>({
      method: 'GET',
      url: `/learn/${encodeURIComponent(slug)}/lessons/${lessonId}`,
    });
  },

  async completeLesson(
    slug: string,
    lessonId: number
  ): Promise<LearnCurriculumResponse> {
    return requestWithSessionGuard<LearnCurriculumResponse>({
      method: 'POST',
      url: `/learn/${encodeURIComponent(slug)}/lessons/${lessonId}/complete`,
    });
  },

  async getQuizQuestions(quizId: number): Promise<QuizQuestion[]> {
    const res = await requestWithSessionGuard<{ data: QuizQuestion[] }>({
      method: 'GET',
      url: `/quizzes/${quizId}/take`,
    });
    return res.data ?? [];
  },

  async startOrResumeAttempt(quizId: number): Promise<QuizAttempt> {
    const res = await requestWithSessionGuard<{ data: QuizAttempt }>({
      method: 'POST',
      url: `/quizzes/${quizId}/attempts`,
    });
    return res.data;
  },

  async saveAnswer(
    attemptId: number,
    questionId: number,
    selectedAnswerIds: number[]
  ): Promise<{ question_id: number }> {
    return requestWithSessionGuard<{ question_id: number }>({
      method: 'POST',
      url: `/attempts/${attemptId}/answer`,
      data: {
        question_id: questionId,
        selected_answer_ids: selectedAnswerIds,
      },
    });
  },

  async submitAttempt(attemptId: number): Promise<QuizAttempt> {
    const res = await requestWithSessionGuard<{ data: QuizAttempt }>({
      method: 'POST',
      url: `/attempts/${attemptId}/submit`,
    });
    return res.data;
  },

  async getQuizAttempts(quizId: number): Promise<QuizAttempt[]> {
    const res = await requestWithSessionGuard<{ data: QuizAttempt[] }>({
      method: 'GET',
      url: `/quizzes/${quizId}/attempts`,
    });
    return res.data ?? [];
  },

  async getAttemptDetail(attemptId: number): Promise<QuizAttempt> {
    const res = await requestWithSessionGuard<{ data: QuizAttempt }>({
      method: 'GET',
      url: `/attempts/${attemptId}`,
    });
    return res.data;
  },
};
