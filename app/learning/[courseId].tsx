import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import {
  useCompleteLesson,
  useLearnCurriculum,
  useLesson,
  useQuizAttempts,
  useQuizQuestions,
  useSaveQuizAnswer,
  useStartQuizAttempt,
  useSubmitQuizAttempt,
} from '@/hooks/queries/useLearning';
import { ApiError } from '@/services/api/client';
import type { LearnLessonItem, LearnQuizItem } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { IconBox } from '@/components/ui/IconBox';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ActionModal } from '@/components/ui/ActionModal';
import { ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

type ActiveItem =
  | { type: 'lesson'; data: LearnLessonItem }
  | { type: 'quiz'; data: LearnQuizItem };

interface ParsedLessonContent {
  videos: Array<{ mp4: string; poster?: string }>;
  vimeos: string[];
  cleanHtml: string;
}

function resolveStorageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('/storage/')) {
    return `${ENV.apiBaseUrl}${trimmed}`;
  }
  return trimmed.replace(/^https?:\/\/[^/]+\/storage\//, `${ENV.apiBaseUrl}/storage/`);
}

function parseLessonHtml(rawHtml: string): ParsedLessonContent {
  let html = rawHtml.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');

  const videos: Array<{ mp4: string; poster?: string }> = [];
  html = html.replace(/\[video([^\]]*)\](?:\[\/video\])?/gi, (_match, attrs: string) => {
    const mp4Match = attrs.match(/mp4=["']([^"']+)["']/i);
    const posterMatch = attrs.match(/poster=["']([^"']+)["']/i);
    if (mp4Match?.[1]) {
      videos.push({
        mp4: resolveStorageUrl(mp4Match[1]),
        poster: posterMatch?.[1] ? resolveStorageUrl(posterMatch[1]) : undefined,
      });
    }
    return '';
  });

  const vimeos: string[] = [];
  html = html.replace(
    /<iframe[^>]+src=["'](https:\/\/player\.vimeo\.com\/[^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_match, src: string) => {
      vimeos.push(src);
      return '';
    }
  );

  html = html.replace(
    /(src|href)=["']((?:https?:\/\/[^"']+)?\/storage\/[^"']+)["']/gi,
    (_match, attr: string, url: string) => `${attr}="${resolveStorageUrl(url)}"`
  );

  return { videos, vimeos, cleanHtml: html.trim() };
}

export default function LearningPlayerScreen() {
  const {
    courseId: slug,
    itemType,
    itemId,
  } = useLocalSearchParams<{
    courseId: string;
    itemType?: 'lesson' | 'quiz';
    itemId?: string;
  }>();
  const { colors, themeVars } = useTheme();
  const courseSlug = slug ?? '';
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const curriculumQuery = useLearnCurriculum(courseSlug);
  const curriculum = curriculumQuery.data;

  const allItems = useMemo<ActiveItem[]>(() => {
    if (!curriculum) return [];
    return [
      ...curriculum.lessons.map((l) => ({ type: 'lesson' as const, data: l })),
      ...curriculum.quizzes.map((q) => ({ type: 'quiz' as const, data: q })),
    ];
  }, [curriculum]);

  const [activeTarget, setActiveTarget] = useState<{
    type: 'lesson' | 'quiz';
    id: number;
  } | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  useEffect(() => {
    if (!activeTarget && allItems.length > 0) {
      const requestedId = itemId ? Number(itemId) : null;
      const requestedItem =
        itemType && requestedId
          ? allItems.find(
              (i) => i.type === itemType && i.data.id === requestedId
            )
          : undefined;

      const firstOpen =
        requestedItem ??
        allItems.find((i) =>
          i.type === 'lesson' ? !i.data.completed && !i.data.locked_until : !i.data.passed
        ) ??
        allItems[0];
      setActiveTarget({ type: firstOpen.type, id: firstOpen.data.id });
    }
  }, [activeTarget, allItems, itemType, itemId]);

  const activeIdx = activeTarget
    ? allItems.findIndex(
        (i) => i.type === activeTarget.type && i.data.id === activeTarget.id
      )
    : -1;
  const activeItem = activeIdx >= 0 ? allItems[activeIdx] : undefined;
  const prevItem = activeIdx > 0 ? allItems[activeIdx - 1] : undefined;
  const nextItem =
    activeIdx >= 0 && activeIdx < allItems.length - 1
      ? allItems[activeIdx + 1]
      : undefined;

  const selectItem = (item: ActiveItem) => {
    setActiveTarget({ type: item.type, id: item.data.id });
  };

  if (curriculumQuery.isLoading) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Course" />
        <LoadingState icon="book-outline" message="Loading curriculum..." />
      </View>
    );
  }

  if (curriculumQuery.isError || !curriculum) {
    const err = curriculumQuery.error;
    const isNotEnrolled = err instanceof ApiError && err.status === 403;
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Course" />
        <ErrorRetryState
          message={err instanceof Error ? err.message : undefined}
          onRetry={() =>
            isNotEnrolled
              ? router.replace(`/courses/${courseSlug}`)
              : curriculumQuery.refetch()
          }
        />
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader
        variant="back"
        backLabel={curriculum.course.title}
        rightElement={
          <Pressable
            onPress={() => setDrawerVisible(true)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('courseDetail.curriculum')}
            className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 items-center justify-center active:opacity-80"
          >
            <Ionicons name="list-outline" size={20} color="#FFFFFF" />
          </Pressable>
        }
      />

      {/* Course Progress Strip */}
      <View className="bg-surface border-b border-border px-4 py-3">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center gap-2">
            <View className="px-2 py-0.5 rounded-md bg-primary-soft">
              <Text className="font-poppins-semibold text-[11px] text-ink">
                Step {Math.max(1, activeIdx + 1)} of {Math.max(1, allItems.length)}
              </Text>
            </View>
            <Text className="font-poppins text-[12px] text-muted">
              {curriculum.status === 'completed' ? 'Course Completed' : 'In Progress'}
            </Text>
          </View>
          <Text className="font-poppins-bold text-[13px] text-ink">
            {Math.round(curriculum.progress)}%
          </Text>
        </View>
        <ProgressBar
          percent={curriculum.progress}
          colorClass={curriculum.progress >= 100 ? 'bg-success' : 'bg-primary'}
          height={6}
        />
      </View>

      {/* Active Item */}
      <View className="flex-1">
        {!activeItem ? (
          <View className="p-6">
            <Text className="font-poppins text-[14px] text-muted text-center">
              {t('courseDetail.emptyCurriculum')}
            </Text>
          </View>
        ) : activeItem.type === 'lesson' ? (
          <LessonPlayer
            slug={courseSlug}
            lessonItem={activeItem.data}
            hasNext={Boolean(nextItem)}
            onNext={() => nextItem && selectItem(nextItem)}
            certificateNumber={curriculum.certificate?.certificate_number ?? null}
            onViewCertificate={() => router.push('/certificates')}
          />
        ) : (
          <QuizPlayer slug={courseSlug} quizItem={activeItem.data} />
        )}
      </View>

      {/* Bottom Prev / Next Bar */}
      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="bg-surface border-t border-border px-4 pt-3 flex-row items-center gap-2.5"
      >
        <View className="flex-1">
          <Button
            title={t('learning.previous')}
            variant="outline"
            disabled={!prevItem}
            leftIcon={
              <Ionicons
                name="arrow-back"
                size={16}
                color={prevItem ? colors.text : colors.mutedText}
              />
            }
            onPress={() => prevItem && selectItem(prevItem)}
          />
        </View>
        <View className="flex-1">
          {nextItem ? (
            <Button
              title={t('learning.next')}
              variant="secondary"
              rightIcon={<Ionicons name="arrow-forward" size={16} color="#FFFFFF" />}
              onPress={() => selectItem(nextItem)}
            />
          ) : curriculum.certificate ? (
            <Button
              title="Certificate"
              variant="primary"
              rightIcon={<Ionicons name="ribbon-outline" size={16} color={colors.onPrimary} />}
              onPress={() => router.push('/certificates')}
            />
          ) : (
            <Button
              title={t('learning.next')}
              variant="secondary"
              disabled
            />
          )}
        </View>
      </View>

      {/* Curriculum Sheet Modal */}
      <Modal
        visible={drawerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDrawerVisible(false)}
      >
        <Pressable
          onPress={() => setDrawerVisible(false)}
          style={themeVars}
          className="flex-1 bg-black/50 justify-end"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{ maxHeight: '75%', paddingBottom: Math.max(insets.bottom, 16) }}
            className="bg-surface rounded-t-[24px] p-4"
          >
            <View className="w-10 h-1 bg-border rounded-full self-center mb-3" />
            <View className="flex-row items-center justify-between mb-3 px-2">
              <Text className="font-poppins-bold text-[17px] text-ink">
                {t('courseDetail.curriculum')} ({Math.round(curriculum.progress)}%)
              </Text>
              <Pressable onPress={() => setDrawerVisible(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView>
              {allItems.map((item, idx) => {
                const isCurrent =
                  activeItem?.type === item.type && activeItem.data.id === item.data.id;
                const isCompleted =
                  item.type === 'lesson' ? item.data.completed : item.data.passed;
                const isLocked =
                  item.type === 'lesson' && Boolean(item.data.locked_until);

                return (
                  <Pressable
                    key={`${item.type}-${item.data.id}`}
                    onPress={() => {
                      selectItem(item);
                      setDrawerVisible(false);
                    }}
                    className={`min-h-[52px] px-3 py-2.5 rounded-control flex-row items-center justify-between mb-1 ${
                      isCurrent ? 'bg-primary-soft border border-primary/50' : ''
                    } ${isLocked ? 'opacity-50' : ''}`}
                  >
                    <View className="flex-row items-center gap-3 flex-1 mr-2">
                      <IconBox
                        icon={
                          item.type === 'quiz'
                            ? 'help-circle-outline'
                            : 'play-circle-outline'
                        }
                        tone={isCurrent ? 'primary' : 'neutral'}
                        size={34}
                        iconSize={17}
                      />
                      <Text className="font-poppins-medium text-[14px] text-ink flex-1">
                        {idx + 1}. {item.data.title}
                      </Text>
                    </View>
                    {isCompleted ? (
                      <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                    ) : isLocked ? (
                      <Ionicons name="lock-closed-outline" size={16} color={colors.mutedText} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function NativeLessonVideo({ mp4 }: { mp4: string }) {
  const player = useVideoPlayer(mp4, (p) => {
    p.loop = false;
  });

  return (
    <View className="w-full h-[210px] rounded-card overflow-hidden bg-black mb-4 border border-border">
      <VideoView
        player={player}
        style={{ width: '100%', height: '100%' }}
        nativeControls
        allowsPictureInPicture
      />
    </View>
  );
}

function LessonPlayer({
  slug,
  lessonItem,
  hasNext,
  onNext,
  certificateNumber,
  onViewCertificate,
}: {
  slug: string;
  lessonItem: LearnLessonItem;
  hasNext: boolean;
  onNext: () => void;
  certificateNumber: string | null;
  onViewCertificate: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const lessonQuery = useLesson(slug, lessonItem.id);
  const completeMutation = useCompleteLesson(slug, lessonItem.id);
  const [completeError, setCompleteError] = useState<string | null>(null);

  if (lessonQuery.isLoading) {
    return <LoadingState icon="play-circle-outline" message="Loading lesson..." />;
  }
  if (lessonQuery.isError || !lessonQuery.data) {
    return (
      <ErrorRetryState
        message={
          lessonQuery.error instanceof Error ? lessonQuery.error.message : undefined
        }
        onRetry={() => lessonQuery.refetch()}
      />
    );
  }

  const lesson = lessonQuery.data;
  const parsed = parseLessonHtml(lesson.content || '');
  const hasMediaOrContent = Boolean(
    lesson.video_url ||
      parsed.videos.length > 0 ||
      parsed.vimeos.length > 0 ||
      parsed.cleanHtml ||
      lesson.attachment
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Lesson Header Card */}
      <View className="bg-surface border border-border rounded-card overflow-hidden mb-4">
        <View className="bg-secondary px-4 py-3 flex-row items-center justify-between">
          <Badge label={t('learning.lesson')} tone="primary" />
          {lessonItem.completed ? (
            <Badge
              label={t('learning.completed')}
              tone="success"
              icon={<Ionicons name="checkmark-circle" size={13} color={colors.success} />}
            />
          ) : (
            <Text className="font-poppins-medium text-[11px] text-white/75">
              Active Lesson
            </Text>
          )}
        </View>
        <View className="p-4">
          <Text className="font-poppins-bold text-[20px] leading-[27px] text-ink">
            {lesson.title}
          </Text>
        </View>
      </View>

      {/* Native Video Players */}
      {lesson.video_url ? (
        <NativeLessonVideo mp4={resolveStorageUrl(lesson.video_url)} />
      ) : null}
      {parsed.videos.map((v, idx) => (
        <NativeLessonVideo key={idx} mp4={v.mp4} />
      ))}

      {/* Vimeo Embeds */}
      {parsed.vimeos.map((vimeoUrl, idx) => (
        <View
          key={idx}
          className="h-[210px] rounded-card border border-border overflow-hidden bg-black mb-4"
        >
          <WebView
            source={{ uri: vimeoUrl }}
            allowsFullscreenVideo
            javaScriptEnabled
          />
        </View>
      ))}

      {/* Script-sanitized Lesson HTML */}
      {parsed.cleanHtml ? (
        <View className="h-[320px] rounded-card border border-border overflow-hidden bg-surface mb-4">
          <WebView
            originWhitelist={['*']}
            javaScriptEnabled={false}
            style={{ backgroundColor: colors.surface }}
            source={{
              html: `<html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>body{font-family:-apple-system,sans-serif;font-size:15px;line-height:1.65;background:${colors.surface};color:${colors.text};margin:16px;}img{max-width:100%;height:auto;border-radius:10px;}a{color:${colors.linkBlue};}</style></head><body>${parsed.cleanHtml}</body></html>`,
            }}
          />
        </View>
      ) : null}

      {!hasMediaOrContent ? (
        <View className="bg-surface border border-border rounded-card p-5 mb-4 items-center">
          <IconBox icon="book-outline" tone="yellow" size={48} iconSize={22} className="mb-3" />
          <Text className="font-poppins-semibold text-[15px] text-ink text-center mb-1">
            Lesson Ready
          </Text>
          <Text className="font-poppins text-[13px] leading-[19px] text-muted text-center">
            No extra reading or video is attached to this lesson. Mark it complete when you are ready to move on.
          </Text>
        </View>
      ) : null}

      {lesson.attachment ? (
        <Pressable
          onPress={() =>
            WebBrowser.openBrowserAsync(resolveStorageUrl(lesson.attachment!))
          }
          className="bg-surface border border-border rounded-card p-3.5 mb-4 flex-row items-center justify-between active:bg-subtle"
        >
          <View className="flex-row items-center gap-3 flex-1 mr-2">
            <IconBox icon="document-attach-outline" tone="yellow" size={40} iconSize={19} />
            <Text numberOfLines={1} className="font-poppins-semibold text-[14px] text-ink flex-1">
              {lesson.attachment_name || 'Download Attachment'}
            </Text>
          </View>
          <Ionicons name="download-outline" size={18} color={colors.text} />
        </Pressable>
      ) : null}

      {!lessonItem.completed ? (
        <Button
          title={t('learning.completeLesson')}
          variant="primary"
          rightIcon={<Ionicons name="checkmark-circle-outline" size={18} color={colors.onPrimary} />}
          loading={completeMutation.isPending}
          onPress={() =>
            completeMutation.mutate(undefined, {
              onError: (err) => {
                setCompleteError(
                  err instanceof Error ? err.message : t('common.errorGeneric')
                );
              },
            })
          }
        />
      ) : (
        <View className="bg-surface border border-border rounded-card p-4">
          <View className="flex-row items-center gap-3">
            <View className="w-10 h-10 rounded-xl bg-success-soft items-center justify-center">
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
            </View>
            <View className="flex-1">
              <Text className="font-poppins-semibold text-[14px] text-ink">
                {certificateNumber ? 'Course Completed!' : 'Lesson Completed'}
              </Text>
              <Text className="font-poppins text-[12px] text-muted">
                {certificateNumber
                  ? `Certificate #${certificateNumber} is ready to download.`
                  : hasNext
                    ? 'Use Next below to continue.'
                    : 'All items in this lesson are completed.'}
              </Text>
            </View>
          </View>

          {!hasNext && certificateNumber ? (
            <View className="mt-3">
              <Button
                title="View Certificate"
                variant="primary"
                rightIcon={<Ionicons name="ribbon-outline" size={16} color={colors.onPrimary} />}
                onPress={onViewCertificate}
              />
            </View>
          ) : null}
        </View>
      )}

      <ActionModal
        visible={Boolean(completeError)}
        tone="danger"
        eyebrow="LESSON ERROR"
        title={t('common.errorGeneric')}
        message={completeError ?? ''}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setCompleteError(null)}
        onClose={() => setCompleteError(null)}
      />
    </ScrollView>
  );
}

function QuizPlayer({
  slug,
  quizItem,
}: {
  slug: string;
  quizItem: LearnQuizItem;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();

  const questionsQuery = useQuizQuestions(quizItem.id);
  const attemptsQuery = useQuizAttempts(quizItem.id);
  const startAttemptMutation = useStartQuizAttempt(quizItem.id);
  const saveAnswerMutation = useSaveQuizAnswer();
  const submitAttemptMutation = useSubmitQuizAttempt(slug);

  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number[]>>({});
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [quizErrorMsg, setQuizErrorMsg] = useState<string | null>(null);

  const questions = questionsQuery.data ?? [];
  const pastAttempts = attemptsQuery.data ?? [];
  const currentQ = questions[questionIdx];

  const handleStartQuiz = async () => {
    try {
      const attempt = await startAttemptMutation.mutateAsync();
      setAttemptId(attempt.id);
      setQuestionIdx(0);
    } catch (err) {
      setQuizErrorMsg(
        err instanceof Error ? err.message : t('common.errorGeneric')
      );
    }
  };

  const handleSelectAnswer = async (
    questionId: number,
    answerId: number,
    questionType?: string
  ) => {
    const isMulti = questionType === 'multi_choice';
    const current = selectedAnswers[questionId] ?? [];
    const nextIds = isMulti
      ? current.includes(answerId)
        ? current.filter((id) => id !== answerId)
        : [...current, answerId]
      : [answerId];

    setSelectedAnswers((prev) => ({ ...prev, [questionId]: nextIds }));

    if (attemptId) {
      try {
        await saveAnswerMutation.mutateAsync({
          attemptId,
          questionId,
          selectedAnswerIds: nextIds,
        });
      } catch {
        // Keep selection locally
      }
    }
  };

  const handleConfirmSubmit = () => {
    if (!attemptId) return;
    setSubmitConfirmOpen(true);
  };

  const handleDoSubmitQuiz = async () => {
    if (!attemptId) return;
    try {
      const submitted = await submitAttemptMutation.mutateAsync(attemptId);
      setSubmitConfirmOpen(false);
      router.push(`/quiz-results/${slug}/${submitted.id}`);
    } catch (err) {
      setSubmitConfirmOpen(false);
      setQuizErrorMsg(
        err instanceof Error ? err.message : t('common.errorGeneric')
      );
    }
  };

  if (questionsQuery.isLoading) {
    return <LoadingState icon="help-circle-outline" message="Loading quiz..." />;
  }
  if (questionsQuery.isError) {
    return <ErrorRetryState onRetry={() => questionsQuery.refetch()} />;
  }

  if (!attemptId) {
    return (
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="bg-surface border border-border rounded-card overflow-hidden">
          <View className="bg-secondary p-5">
            <View className="self-start px-2.5 py-1 rounded-md bg-primary mb-2.5">
              <Text className="font-poppins-semibold text-[10px] tracking-[1px] text-on-primary uppercase">
                ASSESSMENT
              </Text>
            </View>
            <Text className="font-poppins-bold text-[20px] leading-[26px] text-white">
              {quizItem.title}
            </Text>
          </View>

          <View className="p-5">
            <View className="flex-row gap-2.5 mb-5">
              <View className="flex-1 bg-background border border-border rounded-xl p-3 items-center">
                <Text className="font-poppins-bold text-[18px] text-ink">
                  {quizItem.questions_count}
                </Text>
                <Text className="font-poppins text-[11px] text-muted">Questions</Text>
              </View>
              <View className="flex-1 bg-background border border-border rounded-xl p-3 items-center">
                <Text className="font-poppins-bold text-[18px] text-ink">
                  {quizItem.passing_grade}%
                </Text>
                <Text className="font-poppins text-[11px] text-muted">Passing</Text>
              </View>
              <View className="flex-1 bg-background border border-border rounded-xl p-3 items-center">
                <Text className="font-poppins-bold text-[18px] text-ink">
                  {quizItem.best_score !== null ? `${quizItem.best_score}%` : '—'}
                </Text>
                <Text className="font-poppins text-[11px] text-muted">Best Score</Text>
              </View>
            </View>

            <Button
              title={t('learning.startQuiz')}
              variant="primary"
              rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
              loading={startAttemptMutation.isPending}
              onPress={handleStartQuiz}
            />
          </View>
        </View>

        {pastAttempts.length > 0 ? (
          <View className="bg-surface border border-border rounded-card p-4 mt-4">
            <Text className="font-poppins-semibold text-[11px] tracking-[1.2px] text-muted uppercase mb-3">
              PREVIOUS ATTEMPTS ({pastAttempts.length})
            </Text>
            <View className="gap-2.5">
              {pastAttempts.map((att, idx) => (
                <Pressable
                  key={att.id}
                  onPress={() => router.push(`/quiz-results/${slug}/${att.id}`)}
                  className={`flex-row items-center justify-between py-2 active:opacity-80 ${
                    idx > 0 ? 'border-t border-border/60 pt-3' : ''
                  }`}
                >
                  <View className="flex-1 mr-2">
                    <Text className="font-poppins-semibold text-[13px] text-ink">
                      Attempt #{pastAttempts.length - idx} · {Math.round(att.score ?? 0)}%
                    </Text>
                    {att.completed_at ? (
                      <Text className="font-poppins text-[11px] text-muted mt-0.5">
                        {new Date(att.completed_at).toLocaleDateString()}
                      </Text>
                    ) : null}
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Badge
                      label={att.passed ? 'Passed' : att.status === 'in_progress' ? 'In Progress' : 'Failed'}
                      tone={att.passed ? 'success' : att.status === 'in_progress' ? 'primary' : 'error'}
                    />
                    <Ionicons name="chevron-forward" size={15} color={colors.mutedText} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <ActionModal
          visible={Boolean(quizErrorMsg)}
          tone="danger"
          eyebrow="QUIZ ERROR"
          title={t('common.errorGeneric')}
          message={quizErrorMsg ?? ''}
          icon="alert-circle-outline"
          confirmLabel={t('common.ok')}
          onConfirm={() => setQuizErrorMsg(null)}
          onClose={() => setQuizErrorMsg(null)}
        />
      </ScrollView>
    );
  }

  if (!currentQ) return null;

  const chosenIds = selectedAnswers[currentQ.id] ?? [];
  const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-poppins-semibold text-[12px] text-muted uppercase tracking-wider">
          Question {questionIdx + 1} of {questions.length}
        </Text>
        <Text className="font-poppins-semibold text-[12px] text-ink">
          {currentQ.points} pt
        </Text>
      </View>

      <ProgressBar
        percent={((questionIdx + 1) / questions.length) * 100}
        colorClass="bg-secondary"
        height={5}
        className="mb-4"
      />

      <View className="bg-surface border border-border rounded-card p-5 mb-5">
        {currentQ.type === 'multi_choice' ? (
          <Text className="font-poppins-medium text-[11px] text-link-blue uppercase tracking-wider mb-1.5">
            Select all that apply
          </Text>
        ) : null}
        <Text className="font-poppins-semibold text-[17px] leading-[24px] text-ink mb-4">
          {currentQ.title}
        </Text>

        <View className="gap-2.5">
          {currentQ.answers.map((opt, idx) => {
            const selected = chosenIds.includes(opt.id);
            return (
              <Pressable
                key={opt.id}
                onPress={() => handleSelectAnswer(currentQ.id, opt.id, currentQ.type)}
                className={`min-h-[54px] px-3.5 py-3 rounded-control border flex-row items-center gap-3 ${
                  selected
                    ? 'bg-primary-soft border-primary'
                    : 'bg-background border-border'
                }`}
              >
                <View
                  className={`w-7 h-7 rounded-lg items-center justify-center ${
                    selected ? 'bg-primary' : 'bg-surface border border-border'
                  }`}
                >
                  <Text className="font-poppins-semibold text-[12px] text-ink">
                    {optionLetters[idx] ?? idx + 1}
                  </Text>
                </View>
                <Text className="font-poppins text-[14px] text-ink flex-1">
                  {opt.text}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button
            title={t('learning.previous')}
            variant="outline"
            disabled={questionIdx === 0}
            onPress={() => setQuestionIdx((i) => Math.max(0, i - 1))}
          />
        </View>
        {questionIdx < questions.length - 1 ? (
          <View className="flex-1">
            <Button
              title={t('learning.next')}
              variant="secondary"
              onPress={() => setQuestionIdx((i) => Math.min(questions.length - 1, i + 1))}
            />
          </View>
        ) : (
          <View className="flex-1">
            <Button
              title={t('learning.submitQuiz')}
              variant="primary"
              loading={submitAttemptMutation.isPending}
              onPress={handleConfirmSubmit}
            />
          </View>
        )}
      </View>

      <ActionModal
        visible={submitConfirmOpen}
        tone="primary"
        eyebrow="QUIZ SUBMISSION"
        title={t('learning.submitQuiz')}
        message={t('learning.confirmSubmitQuiz')}
        icon="help-circle-outline"
        confirmLabel={t('common.submit')}
        cancelLabel={t('common.cancel')}
        loading={submitAttemptMutation.isPending}
        onConfirm={handleDoSubmitQuiz}
        onClose={() => setSubmitConfirmOpen(false)}
      />

      <ActionModal
        visible={Boolean(quizErrorMsg)}
        tone="danger"
        eyebrow="QUIZ ERROR"
        title={t('common.errorGeneric')}
        message={quizErrorMsg ?? ''}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setQuizErrorMsg(null)}
        onClose={() => setQuizErrorMsg(null)}
      />
    </ScrollView>
  );
}
