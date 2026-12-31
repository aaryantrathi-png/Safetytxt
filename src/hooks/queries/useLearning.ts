import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { learningService } from '@/services/api/learning.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearQuizAttemptState,
  setActiveQuizAttempt,
  setQuizQuestionAnswer,
} from '@/store/slices/learningSlice';
import { queryKeys } from './queryKeys';

export function useLearnCurriculum(slug: string) {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.learnCurriculum(slug),
    queryFn: () => learningService.getLearnCurriculum(slug),
    enabled: Boolean(token) && Boolean(slug),
  });
}

export function useLesson(slug: string, lessonId: number, enabled = true) {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.lesson(slug, lessonId),
    queryFn: () => learningService.getLesson(slug, lessonId),
    enabled: enabled && Boolean(token) && Boolean(slug) && lessonId > 0,
  });
}

export function useCompleteLesson(slug: string, lessonId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => learningService.completeLesson(slug, lessonId),
    onSuccess: (updatedCurriculum) => {
      queryClient.setQueryData(queryKeys.learnCurriculum(slug), updatedCurriculum);
      queryClient.invalidateQueries({ queryKey: queryKeys.lesson(slug, lessonId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.myEnrollments });
      queryClient.invalidateQueries({ queryKey: queryKeys.myCertificates });
    },
  });
}

export function useQuizQuestions(quizId: number, enabled = true) {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.quizQuestions(quizId),
    queryFn: () => learningService.getQuizQuestions(quizId),
    enabled: enabled && Boolean(token) && quizId > 0,
  });
}

export function useQuizAttempts(quizId: number, enabled = true) {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.quizAttempts(quizId),
    queryFn: () => learningService.getQuizAttempts(quizId),
    enabled: enabled && Boolean(token) && quizId > 0,
  });
}

export function useStartQuizAttempt(quizId: number) {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: () => learningService.startOrResumeAttempt(quizId),
    onSuccess: (attempt) => {
      dispatch(setActiveQuizAttempt(attempt));
    },
  });
}

export function useSaveQuizAnswer() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: async (payload: {
      attemptId: number;
      questionId: number;
      selectedAnswerIds: number[];
    }) => {
      dispatch(setQuizQuestionAnswer(payload));
      return learningService.saveAnswer(
        payload.attemptId,
        payload.questionId,
        payload.selectedAnswerIds
      );
    },
  });
}

export function useSubmitQuizAttempt(slug?: string) {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: (attemptId: number) => learningService.submitAttempt(attemptId),
    onSuccess: (attempt) => {
      queryClient.setQueryData(queryKeys.attemptDetail(attempt.id), attempt);
      queryClient.invalidateQueries({ queryKey: queryKeys.quizAttempts(attempt.quiz_id) });
      dispatch(clearQuizAttemptState(attempt.id));
      if (slug) {
        queryClient.invalidateQueries({ queryKey: queryKeys.learnCurriculum(slug) });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.myEnrollments });
      queryClient.invalidateQueries({ queryKey: queryKeys.myCertificates });
    },
  });
}

export function useAttemptDetail(attemptId: number) {
  const token = useAppSelector((s) => s.auth.token);

  return useQuery({
    queryKey: queryKeys.attemptDetail(attemptId),
    queryFn: () => learningService.getAttemptDetail(attemptId),
    enabled: Boolean(token) && attemptId > 0,
  });
}
