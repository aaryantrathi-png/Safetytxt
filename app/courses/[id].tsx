import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPendingRedirect } from '@/store/slices/authSlice';
import {
  useEnrollInCourse,
  useMyEnrollments,
  usePublicCourseDetail,
  useUnenrollCourse,
} from '@/hooks/queries/useCourses';
import { ApiError } from '@/services/api/client';
import type { ContextMenuItem } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { RichCourseOverview } from '@/components/course/RichCourseOverview';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ContextMenu } from '@/components/ui/ContextMenu';
import { ActionModal } from '@/components/ui/ActionModal';
import { ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path.replace(/^https?:\/\/[^/]+\/storage\//, `${ENV.apiBaseUrl}/storage/`);
  }
  if (path.startsWith('/storage/')) {
    return `${ENV.apiBaseUrl}${path}`;
  }
  return `${ENV.apiBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}

export default function CourseDetailsScreen() {
  const { id: slug } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();

  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);

  const courseQuery = usePublicCourseDetail(slug ?? '');
  const enrollmentsQuery = useMyEnrollments();
  const enrollMutation = useEnrollInCourse();
  const unenrollMutation = useUnenrollCourse();

  const [membershipModalMsg, setMembershipModalMsg] = useState<string | null>(null);
  const [unenrollConfirmOpen, setUnenrollConfirmOpen] = useState(false);
  const [errorModalMsg, setErrorModalMsg] = useState<string | null>(null);

  const course = courseQuery.data;
  const enrollment = enrollmentsQuery.data?.find(
    (e) => e.course.slug === slug || (course && e.course.id === course.id)
  );

  const requireLogin = () => {
    dispatch(setPendingRedirect(`/courses/${slug}`));
    router.push('/auth/login');
  };

  const handleEnroll = async () => {
    if (!token) {
      requireLogin();
      return;
    }
    if (!course) return;

    try {
      await enrollMutation.mutateAsync(course.id);
      router.push(`/learning/${course.slug}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setMembershipModalMsg(err.message);
        return;
      }
      setErrorModalMsg(
        err instanceof Error ? err.message : t('common.errorGeneric')
      );
    }
  };

  const handleUnenroll = () => {
    if (!enrollment) return;
    setUnenrollConfirmOpen(true);
  };

  const headerContextItems: ContextMenuItem[] = course
    ? [
        ...(enrollment
          ? [
              {
                id: 'study',
                label: 'Continue studying',
                icon: 'play-outline',
                onPress: () => router.push(`/learning/${course.slug}`),
              },
              {
                id: 'unenroll',
                label: 'Leave course',
                icon: 'exit-outline',
                destructive: true,
                onPress: handleUnenroll,
              },
            ]
          : []),
        {
          id: 'share',
          label: t('contextMenu.shareCourse'),
          icon: 'share-social-outline',
          onPress: () => {
            Share.share({
              message: `${course.title} — ${ENV.siteUrl}/courses/${course.slug}`,
            }).catch(() => {});
          },
        },
      ]
    : [];

  if (courseQuery.isLoading) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('courses.title')} />
        <LoadingState icon="school-outline" message="Loading course details..." />
      </View>
    );
  }

  if (courseQuery.isError || !course) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('courses.title')} />
        <ErrorRetryState onRetry={() => courseQuery.refetch()} />
      </View>
    );
  }

  const imageUrl = resolveMediaUrl(course.featured_image);
  const durationLabel =
    course.duration_value && course.duration_value > 0
      ? `${course.duration_value} ${course.duration_unit || 'week'}${course.duration_value > 1 ? 's' : ''}`
      : 'Lifetime access';
  const progressPct = enrollment?.progress ?? 0;

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader
        variant="back"
        backLabel={t('courses.title')}
        rightElement={
          headerContextItems.length > 0 ? (
            <ContextMenu title={course.title} items={headerContextItems} />
          ) : null
        }
      />

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 140 }}>
        {/* Hero Dark Banner Card */}
        <View className="rounded-card overflow-hidden bg-[#14171C] h-[176px] mb-4 relative">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={{ width: '100%', height: '100%', opacity: 0.45 }}
              contentFit="cover"
            />
          ) : null}
          <View className="absolute inset-0 bg-black/45 p-5 justify-end">
            <Text className="font-poppins-semibold text-[10px] tracking-[1.4px] text-primary uppercase mb-1">
              FOCUS ON SAFETY
            </Text>
            <Text numberOfLines={2} className="font-poppins-bold text-[21px] leading-[27px] text-white">
              {course.title}
            </Text>
          </View>
        </View>

        {/* Metadata Chips Row */}
        <View className="flex-row flex-wrap items-center gap-2.5 mb-5">
          <View className="px-3.5 py-2 rounded-xl bg-surface border border-border flex-row items-center gap-2">
            <Ionicons name="time-outline" size={15} color={colors.mutedText} />
            <Text className="font-poppins-medium text-[12px] text-ink">
              {durationLabel}
            </Text>
          </View>

          {typeof course.students_count === 'number' ? (
            <View className="px-3.5 py-2 rounded-xl bg-surface border border-border flex-row items-center gap-2">
              <Ionicons name="people-outline" size={15} color={colors.mutedText} />
              <Text className="font-poppins-medium text-[12px] text-ink">
                {course.students_count} learners
              </Text>
            </View>
          ) : null}

          {typeof course.quizzes_count === 'number' && course.quizzes_count > 0 ? (
            <View className="px-3.5 py-2 rounded-xl bg-surface border border-border flex-row items-center gap-2">
              <Ionicons name="help-circle-outline" size={15} color={colors.warning} />
              <Text className="font-poppins-medium text-[12px] text-ink">
                {course.quizzes_count} {course.quizzes_count === 1 ? 'Quiz' : 'Quizzes'}
              </Text>
            </View>
          ) : null}

          {course.membership_level?.name ? (
            <View className="px-3.5 py-2 rounded-xl bg-primary-soft border border-border flex-row items-center gap-2">
              <Ionicons name="card-outline" size={15} color={colors.warning} />
              <Text className="font-poppins-semibold text-[12px] text-ink">
                {course.membership_level.name}
                {Number(course.membership_level.price ?? 0) > 0
                  ? ` · $${Number(course.membership_level.price).toFixed(2)}`
                  : ''}
              </Text>
            </View>
          ) : null}

          {enrollment?.status === 'completed' ? (
            <Badge label={t('courseDetail.passed')} tone="success" />
          ) : null}
        </View>

        {enrollment?.certificate ? (
          <View className="mb-5">
            <Button
              title={t('courseDetail.viewCertificate')}
              variant="secondary"
              leftIcon={<Ionicons name="ribbon-outline" size={18} color="#FFFFFF" />}
              onPress={() => router.push('/certificates')}
            />
          </View>
        ) : null}

        {/* Overview */}
        {course.description ? (
          <View className="mb-5">
            <Text className="font-poppins-bold text-[18px] text-ink mb-2.5">
              {t('courseDetail.overview')}
            </Text>
            <RichCourseOverview html={course.description} />
          </View>
        ) : null}

        {/* Course Lessons Card */}
        <View className="bg-surface border border-border rounded-card p-4 mb-5">
          <Text className="font-poppins-semibold text-[11px] tracking-[1.2px] text-muted uppercase mb-3">
            COURSE LESSONS
          </Text>

          {!course.curriculum || course.curriculum.length === 0 ? (
            <Text className="font-poppins text-[14px] text-muted py-2">
              {t('courseDetail.emptyCurriculum')}
            </Text>
          ) : (
            <View className="gap-2.5">
              {course.curriculum.map((item, idx) => {
                const isQuiz = item.type === 'quiz';
                return (
                  <Pressable
                    key={`${item.type}-${item.id}`}
                    disabled={!enrollment}
                    onPress={() => {
                      if (!enrollment) return;
                      router.push({
                        pathname: '/learning/[courseId]',
                        params: {
                          courseId: course.slug,
                          itemType: item.type,
                          itemId: String(item.id),
                        },
                      });
                    }}
                    className={`flex-row items-center justify-between py-1.5 ${
                      idx > 0 ? 'border-t border-border/60 pt-2.5' : ''
                    } ${enrollment ? 'active:opacity-75' : ''}`}
                  >
                    <View className="flex-row items-center gap-2.5 flex-1 mr-2">
                      <Ionicons
                        name={isQuiz ? 'help-circle-outline' : 'play-circle-outline'}
                        size={18}
                        color={isQuiz ? colors.warning : colors.mutedText}
                      />
                      <Text className="font-poppins text-[14px] text-ink flex-1">
                        {idx + 1}. {item.title}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2">
                      {isQuiz ? <Badge label="Quiz" tone="primary" /> : null}
                      {item.questions_count ? (
                        <Text className="font-poppins text-[12px] text-muted">
                          {item.questions_count} Qs
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Area */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="absolute bottom-0 left-0 right-0 bg-surface border-t border-border px-4 pt-3"
      >
        {!token ? (
          <Button
            title={t('common.login')}
            variant="primary"
            onPress={requireLogin}
          />
        ) : enrollment ? (
          <View className="gap-3">
            <View>
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="font-poppins text-[13px] text-muted">
                  Average progress
                </Text>
                <Text className="font-poppins-semibold text-[13px] text-ink">
                  {Math.round(progressPct)}%
                </Text>
              </View>
              <ProgressBar percent={progressPct} colorClass="bg-primary" height={5} />
            </View>

            <Button
              title="Continue"
              variant="secondary"
              rightIcon={<Ionicons name="arrow-forward" size={16} color="#FFFFFF" />}
              onPress={() => router.push(`/learning/${course.slug}`)}
            />
          </View>
        ) : (
          <Button
            title={
              course.membership_level?.name
                ? Number(course.membership_level.price ?? 0) > 0
                  ? `Enroll (${course.membership_level.name})`
                  : 'Enroll Now'
                : t('courseDetail.enrollFree')
            }
            variant="primary"
            loading={enrollMutation.isPending}
            onPress={handleEnroll}
          />
        )}
      </View>
      <ActionModal
        visible={Boolean(membershipModalMsg)}
        tone="primary"
        eyebrow="ACCESS PLAN REQUIRED"
        title="Membership Required"
        message={
          membershipModalMsg ??
          'This course requires an active SafetyTXT membership plan.'
        }
        icon="card-outline"
        confirmLabel="View Membership Plans"
        cancelLabel={t('common.cancel')}
        onConfirm={() => {
          setMembershipModalMsg(null);
          router.push('/membership');
        }}
        onClose={() => setMembershipModalMsg(null)}
      />

      <ActionModal
        visible={unenrollConfirmOpen}
        tone="danger"
        eyebrow="COURSE ENROLLMENT"
        title="Leave course"
        message="Are you sure you want to unenroll from this course?"
        icon="exit-outline"
        confirmLabel="Unenroll"
        cancelLabel={t('common.cancel')}
        loading={unenrollMutation.isPending}
        onConfirm={() => {
          if (!enrollment) return;
          unenrollMutation.mutate(enrollment.id, {
            onSettled: () => setUnenrollConfirmOpen(false),
          });
        }}
        onClose={() => setUnenrollConfirmOpen(false)}
      />

      <ActionModal
        visible={Boolean(errorModalMsg)}
        tone="danger"
        eyebrow="REQUEST ERROR"
        title={t('common.errorGeneric')}
        message={errorModalMsg ?? ''}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setErrorModalMsg(null)}
        onClose={() => setErrorModalMsg(null)}
      />
    </View>
  );
}
