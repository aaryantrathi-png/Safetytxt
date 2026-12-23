import React from 'react';
import { Share, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import type { ContextMenuItem, Enrollment, PublicCourse } from '@/types/models';
import { ContextMenu } from '@/components/ui/ContextMenu';
import { IconBox, type IconBoxTone } from '@/components/ui/IconBox';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface CourseCardProps {
  course: PublicCourse | Enrollment['course'];
  enrollment?: Enrollment;
  variant?: 'vertical' | 'horizontal' | 'row' | 'grid2' | 'grid3';
  showRowDivider?: boolean;
}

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

function formatDuration(value?: number | null, unit?: string | null): string {
  if (!value || value <= 0) return '0 weeks';
  const label = unit || 'week';
  return `${value} ${value === 1 ? label : `${label}s`}`;
}

function getRowIcon(
  title: string,
  status?: Enrollment['status']
): { icon: keyof typeof Ionicons.glyphMap; tone: IconBoxTone } {
  if (status === 'completed') {
    return { icon: 'checkmark-circle-outline', tone: 'yellow' };
  }
  if (status === 'dropped') {
    return { icon: 'alert-circle-outline', tone: 'danger' };
  }
  const lower = title.toLowerCase();
  if (lower.includes('accident') || lower.includes('slip') || lower.includes('hazard')) {
    return { icon: 'warning-outline', tone: 'yellow' };
  }
  if (lower.includes('driving') || lower.includes('vehicle') || lower.includes('cdl')) {
    return { icon: 'car-outline', tone: 'neutral' };
  }
  if (lower.includes('injury') || lower.includes('safety') || lower.includes('ppe')) {
    return { icon: 'shield-checkmark-outline', tone: 'neutral' };
  }
  return { icon: 'play-circle-outline', tone: 'neutral' };
}

export function CourseCard({
  course,
  enrollment,
  variant = 'vertical',
  showRowDivider = false,
}: CourseCardProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();

  const openCourse = () => {
    router.push(`/courses/${course.slug}`);
  };

  const durationText = formatDuration(course.duration_value, course.duration_unit);
  const imageUrl = resolveMediaUrl(course.featured_image);
  const categoryLabel =
    'category' in course && course.category ? course.category.toUpperCase() : null;

  const statusLabel =
    enrollment?.status === 'completed'
      ? t('courseDetail.passed')
      : enrollment?.status === 'dropped'
        ? t('courseDetail.failed')
        : t('myCourse.inProgress');

  const contextItems: ContextMenuItem[] = [
    {
      id: 'open',
      label: t('contextMenu.openCourse'),
      icon: 'book-outline',
      onPress: openCourse,
    },
    ...(enrollment
      ? [
          {
            id: 'study',
            label: 'Continue studying',
            icon: 'play-outline',
            onPress: () => router.push(`/learning/${course.slug}`),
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
  ];

  if (variant === 'row') {
    const { icon, tone } = getRowIcon(course.title, enrollment?.status);
    const hasProgress = typeof enrollment?.progress === 'number';
    const pct = hasProgress
      ? Math.min(100, Math.max(0, Math.round(enrollment.progress)))
      : 0;
    const isDone = enrollment?.status === 'completed' || pct >= 100;

    return (
      <ContextMenu title={course.title} items={contextItems} onPress={openCourse}>
        <View
          className={`px-4 py-3.5 flex-row items-center gap-3 bg-surface ${
            showRowDivider ? 'border-t border-border' : ''
          }`}
        >
          <IconBox icon={icon} tone={tone} size={42} iconSize={20} />

          <View className="flex-1 mr-1">
            <View className="flex-row items-start justify-between gap-2">
              <Text
                numberOfLines={2}
                className="flex-1 font-poppins-semibold text-[14px] leading-[19px] text-ink"
              >
                {course.title}
              </Text>
              {hasProgress ? (
                <View className="px-2 py-0.5 rounded-full bg-subtle border border-border">
                  <Text className="font-poppins-bold text-[11px] text-ink">
                    {pct}%
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="flex-row items-center justify-between mt-1">
              <Text className="font-poppins text-[12px] text-muted">
                {statusLabel}
                {!hasProgress ? `  ·  ${durationText}` : ''}
              </Text>
            </View>

            {hasProgress ? (
              <ProgressBar
                percent={pct}
                colorClass={isDone ? 'bg-success' : 'bg-primary'}
                height={5}
                className="mt-2"
              />
            ) : null}
          </View>

          <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
        </View>
      </ContextMenu>
    );
  }

  const isHorizontal = variant === 'horizontal';
  const isGrid2 = variant === 'grid2';
  const isGrid3 = variant === 'grid3';
  const isCompact = isHorizontal || isGrid2 || isGrid3;

  const imageHeight = isGrid3 ? 82 : isGrid2 ? 110 : isHorizontal ? 96 : 168;

  return (
    <ContextMenu title={course.title} items={contextItems} onPress={openCourse}>
      <View
        className={`bg-surface border border-border rounded-card overflow-hidden ${
          isHorizontal ? 'w-[172px] mr-3' : isGrid2 || isGrid3 ? 'w-full mb-3' : 'w-full mb-4'
        }`}
      >
        <View className="relative bg-subtle">
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={{ width: '100%', height: imageHeight }}
              contentFit="cover"
              transition={200}
              accessibilityLabel={course.title}
            />
          ) : (
            <View
              style={{ height: imageHeight }}
              className="w-full bg-subtle items-center justify-center"
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={isGrid3 ? 24 : 34}
                color={colors.mutedText}
              />
            </View>
          )}

          {!isCompact && categoryLabel ? (
            <View className="absolute bottom-3 left-3 bg-[#111827]/85 px-2.5 py-1 rounded-md">
              <Text className="font-poppins-semibold text-[10px] tracking-[0.8px] text-white uppercase">
                {categoryLabel}
              </Text>
            </View>
          ) : null}
        </View>

        <View className={isGrid3 ? 'p-2.5' : isGrid2 || isHorizontal ? 'p-3' : 'p-4'}>
          <Text
            numberOfLines={2}
            className={`font-poppins-semibold text-ink ${
              isGrid3
                ? 'text-[12px] leading-[16px] min-h-[32px]'
                : isGrid2 || isHorizontal
                  ? 'text-[13px] leading-[18px] min-h-[36px]'
                  : 'text-[16px] leading-[22px]'
            }`}
          >
            {course.title}
          </Text>

          <View className="flex-row items-center gap-1 mt-1.5">
            <Ionicons
              name="time-outline"
              size={isGrid3 ? 11 : 13}
              color={colors.mutedText}
            />
            <Text
              numberOfLines={1}
              className={`font-poppins text-muted ${
                isGrid3 ? 'text-[10px]' : 'text-[12px]'
              }`}
            >
              {durationText}
            </Text>
          </View>
        </View>
      </View>
    </ContextMenu>
  );
}
