import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { IconBox } from '@/components/ui/IconBox';
import { SignInPromptCard } from '@/components/ui/StateViews';

export default function SettingsMenuScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('profile.title')} />
        <View className="px-4 pt-2">
          <PageTitleBlock
            eyebrow="ACCOUNT"
            title={t('settings.title')}
            subtitle="Manage how your account works."
          />
          <SignInPromptCard onLogin={() => router.push('/auth/login')} />
        </View>
      </View>
    );
  }

  const rows = [
    {
      id: 'general',
      label: t('settings.general'),
      subtitle: 'Edit your profile information',
      icon: 'person-outline' as const,
      route: '/settings/general',
    },
    {
      id: 'password',
      label: t('settings.password'),
      subtitle: 'Change your sign-in password',
      icon: 'lock-closed-outline' as const,
      route: '/settings/password',
    },
    {
      id: 'language',
      label: t('settings.language'),
      subtitle: 'Choose your preferred language',
      icon: 'globe-outline' as const,
      route: '/settings/language',
    },
  ];

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('profile.title')} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <PageTitleBlock
          eyebrow="ACCOUNT"
          title={t('settings.title')}
          subtitle="Manage how your account works."
        />

        {/* General / Password / Language Card */}
        <View className="bg-surface border border-border rounded-card overflow-hidden mb-5">
          {rows.map((row, idx) => (
            <Pressable
              key={row.id}
              onPress={() => router.push(row.route as never)}
              accessibilityRole="button"
              className={`min-h-[68px] px-4 py-3 flex-row items-center justify-between active:bg-subtle ${
                idx > 0 ? 'border-t border-border' : ''
              }`}
            >
              <View className="flex-row items-center gap-3 flex-1 mr-2">
                <IconBox icon={row.icon} tone="neutral" size={40} iconSize={19} />
                <View className="flex-1">
                  <Text className="font-poppins-semibold text-[15px] text-ink">
                    {row.label}
                  </Text>
                  <Text className="font-poppins text-[12px] text-muted">
                    {row.subtitle}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
            </Pressable>
          ))}
        </View>

        {/* Account Management Section */}
        <Text className="font-poppins-semibold text-[11px] tracking-[1.2px] text-muted uppercase mb-2.5">
          ACCOUNT MANAGEMENT
        </Text>

        <View className="bg-surface border border-border rounded-card overflow-hidden">
          <Pressable
            onPress={() => router.push('/settings/delete-account')}
            accessibilityRole="button"
            className="min-h-[68px] p-4 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="trash-outline" tone="danger" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-error">
                  Delete account
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  Permanently remove your account
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.error} />
          </Pressable>

          <View className="h-[1px] bg-border mx-4" />

          <Pressable
            onPress={() => router.push('/settings/two-factor')}
            accessibilityRole="button"
            className="min-h-[64px] px-4 py-3 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="shield-checkmark-outline" tone="neutral" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  Two-step sign-in
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  Authenticator app & recovery codes
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
