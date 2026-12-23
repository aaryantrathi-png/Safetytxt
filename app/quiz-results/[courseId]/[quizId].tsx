import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAttemptDetail } from '@/hooks/queries/useLearning';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

export default function QuizResultsScreen() {
  const { courseId: slug, quizId: attemptIdParam } = useLocalSearchParams<{
    courseId: string;
    quizId: string;
  }>();
  const attemptId = Number(attemptIdParam);
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();

  const attemptQuery = useAttemptDetail(attemptId);

  if (attemptQuery.isLoading) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Learning" />
        <LoadingState icon="analytics-outline" message="Loading quiz results..." />
      </View>
    );
  }

  if (attemptQuery.isError || !attemptQuery.data) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Learning" />
        <ErrorRetryState onRetry={() => attemptQuery.refetch()} />
      </View>
    );
  }

  const attempt = attemptQuery.data;
  const passed = Boolean(attempt.passed);
  const score = Math.round(attempt.score ?? 0);

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel="Learning" />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Result Summary Card */}
        <View className="bg-surface border border-border rounded-card overflow-hidden mb-5">
          <View className="bg-secondary p-6 items-center">
            <View
              className={`w-16 h-16 rounded-2xl items-center justify-center mb-3 ${
                passed ? 'bg-success-soft' : 'bg-error-soft'
              }`}
            >
              <Ionicons
                name={passed ? 'checkmark-circle' : 'close-circle'}
                size={34}
                color={passed ? colors.success : colors.error}
              />
            </View>

            <Badge
              label={passed ? t('quizResults.passed') : t('quizResults.failed')}
              tone={passed ? 'success' : 'error'}
            />

            <Text className="font-poppins-bold text-[38px] leading-[46px] text-white mt-3">
              {score}%
            </Text>
            <Text className="font-poppins text-[13px] text-white/75">
              {attempt.earned_points ?? 0} / {attempt.total_points} points earned
            </Text>
          </View>

          {attempt.answers && attempt.answers.length > 0 ? (
            <View className="p-4">
              <Text className="font-poppins-semibold text-[12px] tracking-wider text-muted uppercase mb-2.5">
                {t('quizResults.answerReview')}
              </Text>
              {attempt.answers.map((ans, idx) => (
                <View
                  key={ans.question_id}
                  className={`flex-row items-center justify-between py-2.5 ${
                    idx > 0 ? 'border-t border-border' : ''
                  }`}
                >
                  <Text className="font-poppins-medium text-[14px] text-ink">
                    Question #{idx + 1}
                  </Text>
                  <Badge
                    label={ans.is_correct ? t('quizResults.correct') : t('quizResults.incorrect')}
                    tone={ans.is_correct ? 'success' : 'error'}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <Button
          title="Back to Course"
          variant="primary"
          rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
          onPress={() => router.replace(`/learning/${slug}`)}
        />
      </ScrollView>
    </View>
  );
}
