import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  CertificateSummary,
  Enrollment,
  QuizAttempt,
} from '@/types/models';
import { clearAuthSession } from './authSlice';

export interface LearningState {
  enrollments: Enrollment[];
  certificates: CertificateSummary[];
  activeQuizAttempt: QuizAttempt | null;
  /** Map of attemptId -> questionId -> selectedAnswerIds */
  quizAnswersByAttempt: Record<number, Record<number, number[]>>;
}

const initialState: LearningState = {
  enrollments: [],
  certificates: [],
  activeQuizAttempt: null,
  quizAnswersByAttempt: {},
};

const learningSlice = createSlice({
  name: 'learning',
  initialState,
  reducers: {
    setEnrollments(state, action: PayloadAction<Enrollment[]>) {
      state.enrollments = action.payload;
    },
    setCertificates(state, action: PayloadAction<CertificateSummary[]>) {
      state.certificates = action.payload;
    },
    setActiveQuizAttempt(state, action: PayloadAction<QuizAttempt | null>) {
      state.activeQuizAttempt = action.payload;
    },
    setQuizQuestionAnswer(
      state,
      action: PayloadAction<{
        attemptId: number;
        questionId: number;
        selectedAnswerIds: number[];
      }>
    ) {
      const { attemptId, questionId, selectedAnswerIds } = action.payload;
      if (!state.quizAnswersByAttempt[attemptId]) {
        state.quizAnswersByAttempt[attemptId] = {};
      }
      state.quizAnswersByAttempt[attemptId][questionId] = selectedAnswerIds;
    },
    clearQuizAttemptState(state, action: PayloadAction<number>) {
      delete state.quizAnswersByAttempt[action.payload];
      if (state.activeQuizAttempt?.id === action.payload) {
        state.activeQuizAttempt = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(clearAuthSession.fulfilled, () => initialState);
  },
});

export const {
  setEnrollments,
  setCertificates,
  setActiveQuizAttempt,
  setQuizQuestionAnswer,
  clearQuizAttemptState,
} = learningSlice.actions;

export default learningSlice.reducer;
