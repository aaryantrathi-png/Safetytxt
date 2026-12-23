import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import { useMyEnrollments } from '@/hooks/queries/useCourses';
import type { CourseFilterType } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import { CourseCard } from '@/components/course/CourseCard';
import {
  EmptyState,
  ErrorRetryState,
  LoadingState,
  SignInPromptCard,
} from '@/components/ui/StateViews';

export default function MyCourseScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);

  const [activeFilter, setActiveFilter] = useState<CourseFilterType>('all');

  const segmentOptions: SegmentOption<CourseFilterType>[] = [
    { key: 'all', label: t('myCourse.all') },
    { key: 'in-progress', label: t('myCourse.inProgress') },
    { key: 'passed', label: t('myCourse.passed') },
    { key: 'failed', label: t('myCourse.failed') },
  ];

  const enrollmentsQuery = useMyEnrollments();

  const filteredEnrollments = useMemo(() => {
    const list = enrollmentsQuery.data ?? [];
    return list.filter((enrollment) => {
      if (activeFilter === 'in-progress') return enrollment.status === 'active';
      if (activeFilter === 'passed') return enrollment.status === 'completed';
      if (activeFilter === 'failed') return enrollment.status === 'dropped';
      return true;
    });
  }, [enrollmentsQuery.data, activeFilter]);

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="eyebrow" eyebrow="FOCUS ON SAFETY" rightAction="search" />
        <View className="px-4 pt-3">
          <PageTitleBlock
            eyebrow="YOUR TRAINING"
            title="My courses"
            subtitle="Pick up where you left off."
          />
          <SignInPromptCard
            onLogin={() => router.push('/auth/login')}
            onRegister={() => router.push('/auth/register')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="eyebrow" eyebrow="FOCUS ON SAFETY" rightAction="search" />

      {enrollmentsQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="YOUR TRAINING"
            title="My courses"
            subtitle="Pick up where you left off."
          />
          <LoadingState icon="play-circle-outline" message="Loading your courses..." />
        </View>
      ) : enrollmentsQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="YOUR TRAINING"
            title="My courses"
            subtitle="Pick up where you left off."
          />
          <ErrorRetryState onRetry={() => enrollmentsQuery.refetch()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 110 }}
          refreshControl={
            <RefreshControl
              refreshing={enrollmentsQuery.isRefetching}
              onRefresh={() => {
                void enrollmentsQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
        >
          <View className="mb-4">
            <PageTitleBlock
              eyebrow="YOUR TRAINING"
              title="My courses"
              subtitle="Pick up where you left off."
            />
            <SegmentedControl
              options={segmentOptions}
              value={activeFilter}
              onChange={setActiveFilter}
            />
          </View>

          {filteredEnrollments.length === 0 ? (
            <EmptyState
              icon="book-outline"
              title={t('myCourse.empty')}
              subtitle="Browse the catalog and enroll in a course to get started."
              actionLabel="Browse Courses"
              onAction={() => router.push('/courses')}
            />
          ) : (
            <View className="bg-surface border border-border rounded-card overflow-hidden">
              {filteredEnrollments.map((enrollment, idx) => (
                <CourseCard
                  key={enrollment.id}
                  course={enrollment.course}
                  enrollment={enrollment}
                  variant="row"
                  showRowDivider={idx > 0}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}
