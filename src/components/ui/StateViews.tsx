import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/useTheme';
import { Button } from './Button';
import { IconBox } from './IconBox';

export function LoadingState({
  message,
  icon = 'school-outline',
}: {
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center py-14 px-6">
      <View className="bg-surface border border-border rounded-card px-8 py-6 items-center">
        <View className="relative mb-3">
          <IconBox icon={icon} tone="yellow" size={56} iconSize={26} />
          <View className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary items-center justify-center border-2 border-surface">
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        </View>
        <Text className="font-poppins-semibold text-[15px] text-ink text-center">
          {message ?? t('common.loading')}
        </Text>
        <Text className="font-poppins text-[12px] text-muted mt-0.5 text-center">
          SafetyTXT Training Portal
        </Text>
      </View>
    </View>
  );
}

export function EmptyState({
  icon = 'book-outline',
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View className="items-center justify-center py-12 px-6">
      <View className="w-16 h-16 rounded-2xl bg-subtle items-center justify-center mb-4">
        <Ionicons name={icon} size={28} color={colors.mutedText} />
      </View>
      <Text className="font-poppins-semibold text-[16px] leading-[24px] text-ink text-center">
        {title}
      </Text>
      {subtitle ? (
        <Text className="font-poppins text-[14px] leading-[20px] text-muted text-center mt-1.5">
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          variant="secondary"
          fullWidth={false}
          onPress={onAction}
          className="mt-5"
        />
      ) : null}
    </View>
  );
}

export function ErrorRetryState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon="alert-circle-outline"
      title={t('common.errorGeneric')}
      subtitle={message}
      actionLabel={t('common.retry')}
      onAction={onRetry}
    />
  );
}

export function SignInPromptCard({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister?: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const perks = [
    {
      icon: 'play-circle-outline' as const,
      label: 'Resume active lessons & quizzes',
    },
    {
      icon: 'bar-chart-outline' as const,
      label: 'Track real-time course progress',
    },
    {
      icon: 'ribbon-outline' as const,
      label: 'Download verified PDF certificates',
    },
  ];

  return (
    <View className="bg-surface border border-border rounded-card overflow-hidden">
      {/* Navy Slate Top Header Strip */}
      <View className="bg-secondary p-5">
        <View className="flex-row items-center justify-between mb-3">
          <View className="px-2.5 py-1 rounded-md bg-primary">
            <Text className="font-poppins-semibold text-[10px] tracking-[1px] text-on-primary uppercase">
              SIGN IN REQUIRED
            </Text>
          </View>
          <View className="w-9 h-9 rounded-xl bg-white/15 items-center justify-center">
            <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
          </View>
        </View>

        <Text className="font-poppins-bold text-[20px] leading-[26px] text-white">
          {t('common.signInRequired')}
        </Text>
        <Text className="font-poppins text-[13px] leading-[19px] text-white/75 mt-1">
          {t('common.signInPrompt')}
        </Text>
      </View>

      {/* Benefits + CTAs Body */}
      <View className="p-5">
        <View className="gap-3 mb-5">
          {perks.map((perk) => (
            <View key={perk.label} className="flex-row items-center gap-3">
              <IconBox icon={perk.icon} tone="yellow" size={34} iconSize={16} />
              <Text className="font-poppins-medium text-[13px] text-ink flex-1">
                {perk.label}
              </Text>
            </View>
          ))}
        </View>

        <View className="gap-2.5">
          <Button
            title={t('common.login')}
            variant="primary"
            rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
            onPress={onLogin}
          />
          {onRegister ? (
            <Button title={t('common.register')} variant="secondary" onPress={onRegister} />
          ) : null}
        </View>
      </View>
    </View>
  );
}
