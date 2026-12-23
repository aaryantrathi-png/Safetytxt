import React, { useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { useAppSelector } from '@/store/hooks';
import {
  useCancelMembership,
  useCheckoutMembership,
  useMembershipOptions,
} from '@/hooks/queries/useMembership';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';
import {
  EmptyState,
  ErrorRetryState,
  LoadingState,
  SignInPromptCard,
} from '@/components/ui/StateViews';

function formatCycle(cycle: string): string {
  if (cycle === 'month') return 'Monthly';
  if (cycle === 'year') return 'Yearly';
  return 'One-time';
}

function parseMembershipDescription(raw?: string | null): {
  imageUrl: string | null;
  text: string;
} {
  if (!raw) return { imageUrl: null, text: '' };

  let imageUrl: string | null = null;
  const imgMatch = raw.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
  if (imgMatch?.[1]) {
    const src = imgMatch[1].trim();
    if (src.startsWith('/storage/')) {
      imageUrl = `${ENV.apiBaseUrl}${src}`;
    } else if (src.startsWith('http://') || src.startsWith('https://')) {
      imageUrl = src.replace(/^https?:\/\/[^/]+\/storage\//, `${ENV.apiBaseUrl}/storage/`);
    } else {
      imageUrl = `${ENV.apiBaseUrl}${src.startsWith('/') ? '' : '/'}${src}`;
    }
  }

  const text = raw
    .replace(/<img[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { imageUrl, text };
}

export default function MembershipScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);

  const optionsQuery = useMembershipOptions();
  const checkoutMutation = useCheckoutMembership();
  const cancelMutation = useCancelMembership();

  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleJoin = async (levelId: number) => {
    if (checkoutMutation.isPending) return;
    setActiveLevelId(levelId);
    try {
      const res = await checkoutMutation.mutateAsync(levelId);
      if (res.free) {
        setSuccessOpen(true);
      } else if (res.checkout_url) {
        await WebBrowser.openBrowserAsync(res.checkout_url);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t('common.errorGeneric')
      );
    } finally {
      setActiveLevelId(null);
    }
  };

  const handleCancel = () => {
    setCancelConfirmOpen(true);
  };

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('profile.title')} />
        <View className="p-4">
          <SignInPromptCard onLogin={() => router.push('/auth/login')} />
        </View>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('profile.title')} />

      {optionsQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="PLANS"
            title="Membership"
            subtitle="Choose a training access plan."
          />
          <LoadingState icon="card-outline" message="Loading membership plans..." />
        </View>
      ) : optionsQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="PLANS"
            title="Membership"
            subtitle="Choose a training access plan."
          />
          <ErrorRetryState onRetry={() => optionsQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          data={optionsQuery.data ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={optionsQuery.isRefetching}
              onRefresh={() => {
                void optionsQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            <View className="mb-2">
              <PageTitleBlock
                eyebrow="PLANS & ACCESS"
                title="Membership"
                subtitle="Choose the SafetyTXT plan that fits your training needs."
              />

              {user?.membership_level ? (
                <View className="bg-secondary rounded-card p-4 mb-4 flex-row items-center justify-between">
                  <View className="flex-1 mr-2">
                    <View className="self-start px-2 py-0.5 rounded bg-primary mb-1.5">
                      <Text className="font-poppins-semibold text-[10px] tracking-[0.8px] text-on-primary uppercase">
                        CURRENT PLAN
                      </Text>
                    </View>
                    <Text className="font-poppins-bold text-[17px] text-white">
                      {user.membership_level.name}
                    </Text>
                    <Text className="font-poppins text-[12px] text-white/75 mt-0.5">
                      {user.membership_expires_at
                        ? `Expires ${new Date(user.membership_expires_at).toLocaleDateString()}`
                        : 'Active membership'}
                    </Text>
                  </View>
                  <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
                </View>
              ) : null}
            </View>
          }
          renderItem={({ item }) => {
            const isCurrent = user?.membership_level_id === item.id;
            const isFree = Number(item.price) === 0;
            const parsedDesc = parseMembershipDescription(item.description);

            return (
              <View
                className={`bg-surface rounded-card p-5 mb-3.5 ${
                  isCurrent
                    ? 'border-2 border-primary'
                    : 'border border-border'
                }`}
              >
                <View className="flex-row items-start justify-between gap-2 mb-2">
                  <View className="flex-1">
                    <Text className="font-poppins-bold text-[18px] text-ink">
                      {item.name}
                    </Text>
                    <Text className="font-poppins-medium text-[12px] text-muted mt-0.5">
                      {formatCycle(item.billing_cycle)}
                    </Text>
                  </View>

                  {isCurrent ? (
                    <Badge label="Active" tone="success" />
                  ) : (
                    <Badge
                      label={isFree ? 'Free' : `$${item.price}`}
                      tone={isFree ? 'primary' : 'secondary'}
                    />
                  )}
                </View>

                <View className="flex-row items-baseline gap-1 my-2">
                  <Text className="font-poppins-bold text-[28px] leading-[34px] text-ink">
                    {isFree ? 'Free' : `$${item.price}`}
                  </Text>
                  {!isFree ? (
                    <Text className="font-poppins text-[13px] text-muted">
                      / {item.billing_cycle}
                    </Text>
                  ) : null}
                </View>

                {parsedDesc.imageUrl ? (
                  <Image
                    source={{ uri: parsedDesc.imageUrl }}
                    style={{ width: '100%', height: 42, marginBottom: 10 }}
                    contentFit="contain"
                    contentPosition="left"
                  />
                ) : null}

                {parsedDesc.text ? (
                  <Text className="font-poppins text-[13px] leading-[20px] text-muted mb-4">
                    {parsedDesc.text}
                  </Text>
                ) : null}

                <View className="border-t border-border pt-3.5 mb-4 gap-2">
                  <View className="flex-row items-center gap-2">
                    <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                    <Text className="font-poppins text-[12px] text-ink">
                      {isFree
                        ? 'Access to free & preview safety courses'
                        : 'Full access to compliance courses & quizzes'}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                    <Text className="font-poppins text-[12px] text-ink">
                      Downloadable PDF completion certificates
                    </Text>
                  </View>
                </View>

                {isCurrent ? (
                  <Button
                    title="Cancel Membership"
                    variant="outline"
                    loading={cancelMutation.isPending}
                    onPress={handleCancel}
                  />
                ) : (
                  <Button
                    title={isFree ? 'Activate Free Plan' : 'Select Plan'}
                    variant={isFree ? 'primary' : 'secondary'}
                    rightIcon={
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color={isFree ? colors.onPrimary : colors.onSecondary}
                      />
                    }
                    loading={checkoutMutation.isPending && activeLevelId === item.id}
                    onPress={() => handleJoin(item.id)}
                  />
                )}
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState title="No membership plans available." />}
        />
      )}
      <ActionModal
        visible={successOpen}
        tone="success"
        eyebrow="PLAN ACTIVATED"
        title="Membership Active"
        message="Your SafetyTXT membership plan is now active. You can enroll in eligible courses right away."
        icon="checkmark-circle-outline"
        confirmLabel="Browse Courses"
        cancelLabel={t('common.close')}
        onConfirm={() => {
          setSuccessOpen(false);
          router.push('/courses');
        }}
        onClose={() => setSuccessOpen(false)}
      />

      <ActionModal
        visible={cancelConfirmOpen}
        tone="danger"
        eyebrow="MANAGE PLAN"
        title="Cancel Membership"
        message="Are you sure you want to cancel your current membership plan?"
        icon="warning-outline"
        confirmLabel="Confirm Cancel"
        cancelLabel={t('common.cancel')}
        loading={cancelMutation.isPending}
        onConfirm={async () => {
          await cancelMutation.mutateAsync();
          setCancelConfirmOpen(false);
        }}
        onClose={() => setCancelConfirmOpen(false)}
      />

      <ActionModal
        visible={Boolean(errorMsg)}
        tone="danger"
        eyebrow="MEMBERSHIP ERROR"
        title={t('common.errorGeneric')}
        message={errorMsg ?? ''}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setErrorMsg(null)}
        onClose={() => setErrorMsg(null)}
      />
    </View>
  );
}
