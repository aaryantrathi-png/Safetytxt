import React, { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { useAppSelector } from '@/store/hooks';
import { useMe } from '@/hooks/queries/useUser';
import { useNotificationsList } from '@/hooks/queries/useNotifications';
import {
  useMyCertificates,
  useMyEnrollments,
  usePreviewCourses,
} from '@/hooks/queries/useCourses';
import { usePublicPosts, useSubmitContact } from '@/hooks/queries/useContent';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CourseCard } from '@/components/course/CourseCard';
import { ActionModal } from '@/components/ui/ActionModal';
import { EmptyState, ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();

  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);

  // Hydrate / validate token on launch & fetch notifications unread badge
  useMe();
  useNotificationsList();

  const previewQuery = usePreviewCourses();
  const postsQuery = usePublicPosts();
  const enrollmentsQuery = useMyEnrollments();
  const certificatesQuery = useMyCertificates();
  const contactMutation = useSubmitContact();
  const blogPosts = postsQuery.data?.pages[0]?.data ?? [];

  const [contactOpen, setContactOpen] = useState(false);
  const [firstNameInput, setFirstNameInput] = useState(user?.first_name ?? user?.name ?? '');
  const [emailInput, setEmailInput] = useState(user?.email ?? '');
  const [companyInput, setCompanyInput] = useState('');
  const [phoneInput, setPhoneInput] = useState(user?.phone ?? '');
  const [messageInput, setMessageInput] = useState('');
  const [feedbackModal, setFeedbackModal] = useState<{
    tone: 'primary' | 'success' | 'danger';
    title: string;
    message: string;
  } | null>(null);

  const enrollments = token ? enrollmentsQuery.data ?? [] : [];
  const activeEnrollment = token
    ? enrollments.find((e) => e.status === 'active') ?? enrollments[0]
    : undefined;
  const completedCount = enrollments.filter(
    (e) => e.status === 'completed' || e.progress >= 100
  ).length;
  const averageProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, item) => sum + (item.progress ?? 0), 0) /
            enrollments.length
        )
      : 0;

  const firstName =
    user?.first_name?.trim() ||
    user?.name?.split(' ')[0] ||
    user?.username;

  const onRefresh = () => {
    void previewQuery.refetch();
    void postsQuery.refetch();
    if (token) {
      void enrollmentsQuery.refetch();
      void certificatesQuery.refetch();
    }
  };

  const handleSendContact = async () => {
    if (!firstNameInput.trim() || !emailInput.trim()) {
      setFeedbackModal({
        tone: 'danger',
        title: 'Contact Us',
        message: 'First name and email are required.',
      });
      return;
    }
    try {
      const res = await contactMutation.mutateAsync({
        first_name: firstNameInput.trim(),
        email: emailInput.trim(),
        company_name: companyInput.trim() || undefined,
        phone_number: phoneInput.trim() || undefined,
        message: messageInput.trim() || undefined,
      });
      setContactOpen(false);
      setMessageInput('');
      setFeedbackModal({
        tone: 'success',
        title: 'Message Sent',
        message: res.message || "Thanks — we'll be in touch shortly!",
      });
    } catch (err) {
      setFeedbackModal({
        tone: 'danger',
        title: t('common.errorGeneric'),
        message: err instanceof Error ? err.message : 'Unable to send message.',
      });
    }
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader
        variant="brand"
        rightAction="notifications"
        rightElement={
          token ? (
            <Pressable
              onPress={() => router.push('/assistant')}
              accessibilityRole="button"
              accessibilityLabel="SafetyTXT Assistant"
              className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 items-center justify-center active:opacity-80"
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#FFFFFF" />
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={previewQuery.isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {!token ? (
          <>
            {/* Distinct Guest Hero Heading */}
            <View className="mb-5">
              <Text className="font-poppins-semibold text-[11px] tracking-[1.4px] text-muted uppercase mb-1.5">
                FOCUS ON SAFETY · TRAINING PORTAL
              </Text>
              <Text className="font-poppins-bold text-[32px] leading-[38px] text-ink">
                Safety training,{'\n'}built for your fleet.
              </Text>
              <Text className="font-poppins text-[14px] leading-[21px] text-muted mt-2">
                Explore public courses or sign in to track your progress and certificates.
              </Text>
            </View>

            {/* Distinct Navy Slate Guest Portal Card */}
            <View className="bg-secondary rounded-card p-5 mb-5">
              <View className="self-start px-2.5 py-1 rounded-md bg-primary mb-3">
                <Text className="font-poppins-semibold text-[10px] tracking-[1px] text-on-primary uppercase">
                  LEARNER ACCESS
                </Text>
              </View>

              <Text className="font-poppins-bold text-[20px] leading-[26px] text-white mb-1.5">
                Ready to start learning?
              </Text>
              <Text className="font-poppins text-[13px] leading-[19px] text-white/75 mb-5">
                Sign in to open assigned courses, complete quizzes, and download PDF certificates.
              </Text>

              <View className="flex-row gap-2.5">
                <View className="flex-1">
                  <Button
                    title={t('common.login')}
                    variant="primary"
                    rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
                    onPress={() => router.push('/auth/login')}
                  />
                </View>
                <View className="flex-1">
                  <Pressable
                    onPress={() => router.push('/auth/register')}
                    accessibilityRole="button"
                    className="min-h-[48px] px-4 py-3 rounded-control bg-white/15 border border-white/25 items-center justify-center active:opacity-80"
                  >
                    <Text className="font-poppins-semibold text-[15px] text-white">
                      {t('common.register')}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Guest Value Highlights */}
            <View className="flex-row gap-3 mb-6">
              <View className="flex-1 bg-surface border border-border rounded-card p-3.5">
                <View className="w-9 h-9 rounded-xl bg-primary-soft items-center justify-center mb-2">
                  <Ionicons name="shield-checkmark-outline" size={18} color={colors.warning} />
                </View>
                <Text className="font-poppins-semibold text-[13px] text-ink">
                  Compliance Ready
                </Text>
                <Text className="font-poppins text-[11px] text-muted mt-0.5">
                  Driver & workplace safety modules
                </Text>
              </View>

              <View className="flex-1 bg-surface border border-border rounded-card p-3.5">
                <View className="w-9 h-9 rounded-xl bg-subtle items-center justify-center mb-2">
                  <Ionicons name="ribbon-outline" size={18} color={colors.text} />
                </View>
                <Text className="font-poppins-semibold text-[13px] text-ink">
                  PDF Certificates
                </Text>
                <Text className="font-poppins text-[11px] text-muted mt-0.5">
                  Instant download on completion
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            {/* Signed-in Greeting Title Block */}
            <PageTitleBlock
              eyebrow={user?.membership_level?.name ? `${user.membership_level.name} PLAN` : 'TRAINING PORTAL'}
              title={`Hi, ${firstName || 'Learner'}.`}
              subtitle="What would you like to learn today?"
            />

            {/* Signed-in Navy Slate Hero & Active Course Card */}
            <View className="bg-secondary rounded-card p-5 mb-5">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="font-poppins-semibold text-[10px] tracking-[1.4px] text-primary uppercase">
                  FOCUS ON SAFETY
                </Text>
                <Pressable
                  onPress={() => setContactOpen(true)}
                  hitSlop={8}
                  className="px-2.5 py-1 rounded-lg bg-white/15"
                >
                  <Text className="font-poppins-medium text-[11px] text-white">
                    {t('home.contactUs')}
                  </Text>
                </Pressable>
              </View>

              {activeEnrollment ? (
                <View>
                  <Text className="font-poppins text-[12px] text-white/75 mb-1">
                    {t('home.resumeCourse')}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className="font-poppins-bold text-[19px] leading-[25px] text-white mb-3"
                  >
                    {activeEnrollment.course.title}
                  </Text>

                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="font-poppins text-[12px] text-white/75">
                      Progress
                    </Text>
                    <Text className="font-poppins-semibold text-[12px] text-primary">
                      {Math.round(activeEnrollment.progress)}%
                    </Text>
                  </View>
                  <ProgressBar
                    percent={activeEnrollment.progress}
                    colorClass="bg-primary"
                    height={6}
                    className="mb-4"
                  />

                  <Button
                    title="Continue Learning"
                    variant="primary"
                    fullWidth={false}
                    rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
                    onPress={() => router.push(`/learning/${activeEnrollment.course.slug}`)}
                    className="min-h-[42px] px-4 py-2 rounded-xl self-start"
                  />
                </View>
              ) : (
                <View>
                  <Text className="font-poppins-bold text-[20px] leading-[26px] text-white mb-1.5">
                    Safety, compliance &{'\n'}workforce solutions
                  </Text>
                  <Text className="font-poppins text-[13px] leading-[19px] text-white/75 mb-4">
                    Explore the catalog and enroll in your first safety course.
                  </Text>

                  <Button
                    title="Browse Courses"
                    variant="primary"
                    fullWidth={false}
                    rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
                    onPress={() => router.push('/courses')}
                    className="min-h-[42px] px-4 py-2 rounded-xl self-start"
                  />
                </View>
              )}
            </View>

            {/* Quick Learner Stats & Shortcuts Row */}
            <View className="flex-row gap-2.5 mb-6">
              <Pressable
                onPress={() => router.push('/my-course')}
                className="flex-1 bg-surface border border-border rounded-card p-3.5 active:bg-subtle"
              >
                <View className="w-8 h-8 rounded-lg bg-primary-soft items-center justify-center mb-2">
                  <Ionicons name="book-outline" size={16} color={colors.warning} />
                </View>
                <Text className="font-poppins-bold text-[18px] text-ink">
                  {enrollmentsQuery.data?.length ?? 0}
                </Text>
                <Text className="font-poppins text-[11px] text-muted">
                  My Courses
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/certificates')}
                className="flex-1 bg-surface border border-border rounded-card p-3.5 active:bg-subtle"
              >
                <View className="w-8 h-8 rounded-lg bg-subtle items-center justify-center mb-2">
                  <Ionicons name="ribbon-outline" size={16} color={colors.text} />
                </View>
                <Text className="font-poppins-bold text-[18px] text-ink">
                  {certificatesQuery.data?.length ?? 0}
                </Text>
                <Text className="font-poppins text-[11px] text-muted">
                  Certificates
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.push('/membership')}
                className="flex-1 bg-surface border border-border rounded-card p-3.5 active:bg-subtle"
              >
                <View className="w-8 h-8 rounded-lg bg-subtle items-center justify-center mb-2">
                  <Ionicons name="card-outline" size={16} color={colors.text} />
                </View>
                <Text numberOfLines={1} className="font-poppins-bold text-[14px] leading-[22px] text-ink mt-0.5">
                  {user?.membership_level?.name || 'Plans'}
                </Text>
                <Text className="font-poppins text-[11px] text-muted">
                  Membership
                </Text>
              </Pressable>
            </View>

            {/* Course Progress Breakdown Card */}
            <View className="bg-surface border border-border rounded-card p-4 mb-6">
              <View className="flex-row items-center justify-between mb-3">
                <View>
                  <Text className="font-poppins-bold text-[16px] text-ink">
                    Course Progress
                  </Text>
                  <Text className="font-poppins text-[12px] text-muted">
                    {enrollments.length > 0
                      ? `${completedCount} of ${enrollments.length} completed · ${averageProgress}% avg`
                      : 'Track completion across your courses'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/my-course')}
                  hitSlop={8}
                  className="flex-row items-center gap-0.5"
                >
                  <Text className="font-poppins-medium text-[12px] text-link-blue">
                    See all
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.linkBlue} />
                </Pressable>
              </View>

              {enrollmentsQuery.isLoading ? (
                <LoadingState icon="stats-chart-outline" message="Loading your progress..." />
              ) : enrollments.length === 0 ? (
                <View className="py-4 items-center bg-subtle/60 rounded-xl px-4">
                  <Text className="font-poppins text-[13px] text-muted text-center mb-2.5">
                    No enrolled courses yet. Enroll in a course to track your progress here.
                  </Text>
                  <Pressable
                    onPress={() => router.push('/courses')}
                    className="px-4 py-2 rounded-xl bg-primary active:opacity-85"
                  >
                    <Text className="font-poppins-semibold text-[12px] text-on-primary">
                      Explore Courses
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="gap-3">
                  {enrollments.slice(0, 4).map((item, idx) => {
                    const pct = Math.min(100, Math.max(0, Math.round(item.progress ?? 0)));
                    const isDone = item.status === 'completed' || pct >= 100;
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => router.push(`/courses/${item.course.slug}`)}
                        className={`pt-3 active:opacity-80 ${
                          idx > 0 ? 'border-t border-border/70' : 'pt-0'
                        }`}
                      >
                        <View className="flex-row items-start justify-between gap-2 mb-1.5">
                          <Text
                            numberOfLines={2}
                            className="flex-1 font-poppins-semibold text-[13px] leading-[18px] text-ink"
                          >
                            {item.course.title}
                          </Text>
                          <View className="flex-row items-center gap-1.5">
                            <View
                              className={`px-2 py-0.5 rounded-full ${
                                isDone
                                  ? 'bg-success-soft'
                                  : item.status === 'dropped'
                                    ? 'bg-subtle'
                                    : 'bg-primary-soft'
                              }`}
                            >
                              <Text
                                className={`font-poppins-semibold text-[10px] ${
                                  isDone
                                    ? 'text-success'
                                    : item.status === 'dropped'
                                      ? 'text-muted'
                                      : 'text-ink'
                                }`}
                              >
                                {isDone
                                  ? 'Completed'
                                  : item.status === 'dropped'
                                    ? 'Dropped'
                                    : 'In Progress'}
                              </Text>
                            </View>
                            <Text className="font-poppins-bold text-[12px] text-ink min-w-[34px] text-right">
                              {pct}%
                            </Text>
                          </View>
                        </View>
                        <ProgressBar
                          percent={pct}
                          colorClass={isDone ? 'bg-success' : 'bg-primary'}
                          height={6}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </>
        )}

        {/* Preview Courses Carousel */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text
              className={`font-poppins-bold text-ink ${
                !token ? 'text-[19px]' : 'text-[17px]'
              }`}
            >
              {t('home.previewCourses')}
            </Text>
            <Pressable
              onPress={() => router.push('/courses')}
              hitSlop={8}
              className="flex-row items-center gap-0.5 py-1"
            >
              <Text className="font-poppins-medium text-[13px] text-muted">
                View all
              </Text>
              <Ionicons name="chevron-forward" size={14} color={colors.mutedText} />
            </Pressable>
          </View>

          {previewQuery.isLoading ? (
            <LoadingState icon="book-outline" message="Loading preview courses..." />
          ) : previewQuery.isError ? (
            <ErrorRetryState onRetry={() => previewQuery.refetch()} />
          ) : previewQuery.data && previewQuery.data.length > 0 ? (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={previewQuery.data}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <CourseCard course={item} variant="horizontal" />
              )}
            />
          ) : (
            <EmptyState title={t('courses.noResults')} />
          )}
        </View>

        {/* Safety Blog Carousel */}
        {blogPosts.length > 0 ? (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text
                className={`font-poppins-bold text-ink ${
                  !token ? 'text-[19px]' : 'text-[17px]'
                }`}
              >
                Safety Blog
              </Text>
              <Pressable
                onPress={() => router.push('/blog' as never)}
                hitSlop={8}
                className="flex-row items-center gap-0.5 py-1"
              >
                <Text className="font-poppins-medium text-[13px] text-muted">
                  View all
                </Text>
                <Ionicons name="chevron-forward" size={14} color={colors.mutedText} />
              </Pressable>
            </View>

            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={blogPosts.slice(0, 6)}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => {
                const img = item.featured_image
                  ? item.featured_image.replace(
                      /^https?:\/\/[^/]+\/storage\//,
                      `${ENV.apiBaseUrl}/storage/`
                    )
                  : null;
                return (
                  <Pressable
                    onPress={() => router.push(`/blog/${item.slug}` as never)}
                    className="w-[230px] mr-3 bg-surface border border-border rounded-card overflow-hidden active:opacity-90"
                  >
                    {img ? (
                      <Image
                        source={{ uri: img }}
                        style={{ width: '100%', height: 112 }}
                        contentFit="cover"
                      />
                    ) : (
                      <View className="h-[112px] bg-secondary items-center justify-center">
                        <Ionicons name="newspaper-outline" size={28} color={colors.primary} />
                      </View>
                    )}
                    <View className="p-3">
                      <Text
                        numberOfLines={2}
                        className="font-poppins-semibold text-[13px] leading-[18px] text-ink mb-1"
                      >
                        {item.title}
                      </Text>
                      {item.published_at ? (
                        <Text className="font-poppins text-[11px] text-muted">
                          {new Date(item.published_at).toLocaleDateString()}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              }}
            />
          </View>
        ) : null}

        {/* Bottom Website & Support Phone Card */}
        <View className="bg-surface border border-border rounded-card px-4 py-3.5 flex-row items-center justify-between">
          <Pressable
            onPress={() => WebBrowser.openBrowserAsync(ENV.siteUrl)}
            className="flex-row items-center gap-2 py-1"
            accessibilityRole="link"
          >
            <Ionicons name="globe-outline" size={17} color={colors.mutedText} />
            <Text className="font-poppins-medium text-[13px] text-ink">
              SafetyTXT.com
            </Text>
          </Pressable>

          <Pressable
            onPress={() => Linking.openURL(`tel:${ENV.supportPhone.replace(/\s+/g, '')}`)}
            className="flex-row items-center gap-1.5 py-1"
            accessibilityRole="button"
          >
            <Ionicons name="call-outline" size={16} color={colors.mutedText} />
            <Text className="font-poppins-medium text-[13px] text-ink">
              {ENV.supportPhone}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Contact Us Modal (POST /public/contact) */}
      <Modal
        visible={contactOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setContactOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={themeVars}
          className="flex-1 bg-black/50 justify-end"
        >
          <View
            style={{ maxHeight: '85%', paddingBottom: Math.max(insets.bottom, 20) }}
            className="bg-surface rounded-t-[24px] p-5"
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text className="font-poppins-bold text-[18px] text-ink mb-4">
                {t('home.contactUs')}
              </Text>
              <View className="gap-3 mb-4">
                <Input
                  label="First name"
                  value={firstNameInput}
                  onChangeText={setFirstNameInput}
                  placeholder="Sam"
                />
                <Input
                  label="Email"
                  value={emailInput}
                  onChangeText={setEmailInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="sam@example.com"
                />
                <Input
                  label="Company (optional)"
                  value={companyInput}
                  onChangeText={setCompanyInput}
                  placeholder="Company name"
                />
                <Input
                  label="Phone (optional)"
                  value={phoneInput}
                  onChangeText={setPhoneInput}
                  keyboardType="phone-pad"
                  placeholder="555-0100"
                />
                <Input
                  label="Message"
                  value={messageInput}
                  onChangeText={setMessageInput}
                  multiline
                  numberOfLines={3}
                  placeholder="How can we help?"
                />
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Button
                    title={t('common.cancel')}
                    variant="outline"
                    onPress={() => setContactOpen(false)}
                  />
                </View>
                <View className="flex-1">
                  <Button
                    title={t('common.submit')}
                    variant="primary"
                    loading={contactMutation.isPending}
                    onPress={handleSendContact}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <ActionModal
        visible={Boolean(feedbackModal)}
        tone={feedbackModal?.tone ?? 'primary'}
        eyebrow="CONTACT SUPPORT"
        title={feedbackModal?.title ?? ''}
        message={feedbackModal?.message ?? ''}
        icon={
          feedbackModal?.tone === 'success'
            ? 'checkmark-circle-outline'
            : 'alert-circle-outline'
        }
        confirmLabel={t('common.ok')}
        onConfirm={() => setFeedbackModal(null)}
        onClose={() => setFeedbackModal(null)}
      />
    </View>
  );
}
