import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { type ThemeMode } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { changeThemeMode } from '@/store/slices/appSlice';
import { useLogout } from '@/hooks/queries/useAuth';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { IconBox } from '@/components/ui/IconBox';
import { ActionModal } from '@/components/ui/ActionModal';

export default function ProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const dispatch = useAppDispatch();
  const { colors, themeMode, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);
  const localAvatar = useAppSelector((s) => s.app.localAvatar);
  const fallbackLocalUri =
    localAvatar && user?.id && localAvatar.userId === user.id && localAvatar.uri
      ? localAvatar.uri
      : null;
  const avatarUri =
    user?.profile_photo_url !== undefined
      ? user.profile_photo_url
      : fallbackLocalUri;
  const logoutMutation = useLogout();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const themeOptions: Array<{ key: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
    { key: 'system', label: 'Auto', icon: 'phone-portrait-outline' },
    { key: 'light', label: 'Light', icon: 'sunny-outline' },
    { key: 'dark', label: 'Dark', icon: 'moon-outline' },
  ];

  const renderAppearanceCard = () => (
    <View className="bg-surface border border-border rounded-card p-4 mb-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2.5">
          <IconBox icon="contrast-outline" tone="yellow" size={36} iconSize={18} />
          <View>
            <Text className="font-poppins-semibold text-[14px] text-ink">
              Appearance
            </Text>
            <Text className="font-poppins text-[11px] text-muted">
              Choose Light, Dark, or System theme
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-row bg-subtle rounded-xl p-1 gap-1">
        {themeOptions.map((opt) => {
          const active = themeMode === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => dispatch(changeThemeMode(opt.key))}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className={`flex-1 min-h-[38px] rounded-lg flex-row items-center justify-center gap-1.5 ${
                active ? 'bg-surface border border-border' : ''
              }`}
            >
              <Ionicons
                name={opt.icon}
                size={14}
                color={active ? colors.text : colors.mutedText}
              />
              <Text
                className={`text-[12px] ${
                  active
                    ? 'font-poppins-semibold text-ink'
                    : 'font-poppins-medium text-muted'
                }`}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const handleLogout = () => {
    setLogoutModalOpen(true);
  };

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  if (!token) {
    const guestLinks = [
      {
        id: 'language',
        label: t('settings.language'),
        subtitle: 'Choose your preferred app language',
        icon: 'globe-outline' as const,
        onPress: () => router.push('/settings/language'),
      },
      {
        id: 'support',
        label: 'Contact Support',
        subtitle: ENV.supportPhone,
        icon: 'call-outline' as const,
        onPress: () =>
          Linking.openURL(`tel:${ENV.supportPhone.replace(/\s+/g, '')}`),
      },
      {
        id: 'terms',
        label: 'Terms & Privacy',
        subtitle: 'Read SafetyTXT policies',
        icon: 'document-text-outline' as const,
        onPress: () => WebBrowser.openBrowserAsync(ENV.privacyUrl),
      },
    ];

    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="eyebrow" eyebrow="ACCOUNT" />

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 110 }}>
          <PageTitleBlock
            title={t('profile.title')}
            subtitle="Manage your account and preferences."
          />

          {/* Clean White Guest Account Card (distinct from My courses) */}
          <View className="bg-surface border border-border rounded-card p-5 mb-4">
            <View className="flex-row items-center gap-3.5 mb-4">
              <IconBox icon="person-outline" tone="yellow" size={52} iconSize={24} />
              <View className="flex-1">
                <Text className="font-poppins-bold text-[17px] text-ink">
                  Guest Account
                </Text>
                <Text className="font-poppins text-[12px] leading-[18px] text-muted mt-0.5">
                  Sign in to view your orders, certificates, and profile settings.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-2.5">
              <View className="flex-1">
                <Button
                  title={t('common.login')}
                  variant="primary"
                  onPress={() => router.push('/auth/login')}
                />
              </View>
              <View className="flex-1">
                <Button
                  title={t('common.register')}
                  variant="secondary"
                  onPress={() => router.push('/auth/register')}
                />
              </View>
            </View>
          </View>

          {/* Guest Utility & Legal Rows */}
          <View className="bg-surface border border-border rounded-card overflow-hidden mb-6">
            {guestLinks.map((row, idx) => (
              <Pressable
                key={row.id}
                onPress={row.onPress}
                accessibilityRole="button"
                className={`min-h-[64px] px-4 py-3 flex-row items-center justify-between active:bg-subtle ${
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

          {renderAppearanceCard()}

          <Text className="font-poppins text-[12px] text-muted text-center">
            Version {appVersion} · SafetyTXT
          </Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="eyebrow" eyebrow="ACCOUNT" />

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 110 }}>
        <PageTitleBlock
          title={t('profile.title')}
          subtitle="Manage your account and orders."
        />

        {/* Branded Navy Slate User Identity Card */}
        <View className="bg-secondary rounded-card p-5 mb-4">
          <View className="flex-row items-center gap-3.5">
            <Avatar uri={avatarUri} name={user?.name || user?.username || 'Learner'} size={52} />
            <View className="flex-1">
              <Text numberOfLines={1} className="font-poppins-bold text-[18px] text-white">
                {user?.name || user?.username || 'Learner'}
              </Text>
              {user?.email ? (
                <Text numberOfLines={1} className="font-poppins text-[13px] text-white/75 mt-0.5">
                  {user.email}
                </Text>
              ) : null}
            </View>
          </View>

          <View className="border-t border-white/15 pt-3.5 mt-4 flex-row items-center justify-between">
            <View className="px-2.5 py-1 rounded-md bg-primary">
              <Text className="font-poppins-semibold text-[10px] tracking-[1px] text-on-primary uppercase">
                {user?.membership_level?.name ? `${user.membership_level.name}` : 'LEARNER ACCOUNT'}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/membership')}
              hitSlop={8}
              className="flex-row items-center gap-1"
            >
              <Text className="font-poppins-medium text-[12px] text-white/90">
                Manage Plan
              </Text>
              <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {/* Settings, Orders, Certificates & Membership Card */}
        <View className="bg-surface border border-border rounded-card overflow-hidden mb-4">
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            className="min-h-[68px] px-4 py-3 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="settings-outline" tone="neutral" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  {t('profile.settings')}
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  Profile details, password & preferences
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
          </Pressable>

          <View className="h-[1px] bg-border mx-4" />

          <Pressable
            onPress={() => router.push('/my-order')}
            accessibilityRole="button"
            className="min-h-[68px] px-4 py-3 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="bag-outline" tone="neutral" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  {t('profile.myOrders')}
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  View your order history
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
          </Pressable>

          <View className="h-[1px] bg-border mx-4" />

          <Pressable
            onPress={() => router.push('/certificates')}
            accessibilityRole="button"
            className="min-h-[68px] px-4 py-3 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="ribbon-outline" tone="yellow" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  Certificates
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  Download completed PDF certificates
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
          </Pressable>

          <View className="h-[1px] bg-border mx-4" />

          <Pressable
            onPress={() => router.push('/membership')}
            accessibilityRole="button"
            className="min-h-[68px] px-4 py-3 flex-row items-center justify-between active:bg-subtle"
          >
            <View className="flex-row items-center gap-3 flex-1 mr-2">
              <IconBox icon="card-outline" tone="neutral" size={40} iconSize={19} />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  Membership Plans
                </Text>
                <Text className="font-poppins text-[12px] text-muted">
                  View or switch training access plans
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedText} />
          </Pressable>
        </View>

        {/* Appearance Theme Card */}
        {renderAppearanceCard()}

        {/* Logout Card */}
        <Pressable
          onPress={handleLogout}
          disabled={logoutMutation.isPending}
          accessibilityRole="button"
          className="bg-surface border border-border rounded-card p-4 mb-6 flex-row items-center justify-between active:bg-subtle"
        >
          <View className="flex-row items-center gap-3">
            <IconBox icon="log-out-outline" tone="danger" size={40} iconSize={19} />
            <Text className="font-poppins-semibold text-[15px] text-error">
              {t('common.logout')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.error} />
        </Pressable>

        {/* App Version Footer */}
        <Text className="font-poppins text-[12px] text-muted text-center">
          Version {appVersion} · SafetyTXT
        </Text>
      </ScrollView>

      <ActionModal
        visible={logoutModalOpen}
        tone="danger"
        eyebrow="ACCOUNT SESSION"
        title={t('profile.logoutConfirmTitle')}
        message={t('profile.logoutConfirmMessage')}
        icon="log-out-outline"
        confirmLabel={t('common.logout')}
        cancelLabel={t('common.cancel')}
        loading={logoutMutation.isPending}
        onConfirm={() => {
          logoutMutation.mutate(undefined, {
            onSettled: () => setLogoutModalOpen(false),
          });
        }}
        onClose={() => setLogoutModalOpen(false)}
      />
    </View>
  );
}
