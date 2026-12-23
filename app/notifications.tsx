import React from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
} from '@/hooks/queries/useNotifications';
import type { ContextMenuItem, NotificationItem } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { ContextMenu } from '@/components/ui/ContextMenu';
import {
  EmptyState,
  ErrorRetryState,
  LoadingState,
  SignInPromptCard,
} from '@/components/ui/StateViews';

function mapNotificationUrlToRoute(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('/student/learn/')) {
    const slug = url.replace('/student/learn/', '').split('/')[0];
    return slug ? `/learning/${slug}` : '/my-course';
  }
  if (url === '/student' || url.startsWith('/student/courses')) {
    return '/my-course';
  }
  if (url.includes('certificate')) {
    return '/certificates';
  }
  return null;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);

  const notificationsQuery = useNotificationsList();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const items = notificationsQuery.data?.data ?? [];

  const handleOpen = (item: NotificationItem) => {
    if (!item.read) {
      markReadMutation.mutate(item.id);
    }
    const route = mapNotificationUrlToRoute(item.url);
    if (route) {
      router.push(route as never);
    }
  };

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('tabs.home')} />
        <View className="p-4">
          <SignInPromptCard onLogin={() => router.push('/auth/login')} />
        </View>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader
        variant="back"
        backLabel={t('tabs.home')}
        rightElement={
          items.some((i) => !i.read) ? (
            <Pressable
              onPress={() => markAllReadMutation.mutate()}
              hitSlop={8}
              className="px-3 py-1.5 rounded-xl bg-surface border border-border"
            >
              <Text className="font-poppins-medium text-[12px] text-ink">
                {t('notifications.markAllRead')}
              </Text>
            </Pressable>
          ) : null
        }
      />

      {notificationsQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="INBOX"
            title={t('notifications.title')}
            subtitle="Updates on your training and certificates."
          />
          <LoadingState icon="notifications-outline" message="Loading notifications..." />
        </View>
      ) : notificationsQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="INBOX"
            title={t('notifications.title')}
            subtitle="Updates on your training and certificates."
          />
          <ErrorRetryState onRetry={() => notificationsQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={notificationsQuery.isRefetching}
              onRefresh={() => {
                void notificationsQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            <PageTitleBlock
              eyebrow="INBOX"
              title={t('notifications.title')}
              subtitle="Updates on your training and certificates."
            />
          }
          renderItem={({ item }) => {
            const menuItems: ContextMenuItem[] = [
              ...(!item.read
                ? [
                    {
                      id: 'read',
                      label: t('contextMenu.markRead'),
                      icon: 'checkmark-done-outline',
                      onPress: () => markReadMutation.mutate(item.id),
                    },
                  ]
                : []),
              ...(mapNotificationUrlToRoute(item.url)
                ? [
                    {
                      id: 'open',
                      label: t('contextMenu.openCourse'),
                      icon: 'open-outline',
                      onPress: () => handleOpen(item),
                    },
                  ]
                : []),
            ];

            return (
              <ContextMenu
                title={item.title}
                items={menuItems}
                onPress={() => handleOpen(item)}
              >
                <View
                  className={`rounded-card border p-4 mb-3 ${
                    item.read
                      ? 'bg-surface border-border'
                      : 'bg-primary/10 border-primary/40'
                  }`}
                >
                  <View className="flex-row items-center justify-between mb-1">
                    <Text className="font-poppins-semibold text-[15px] text-ink flex-1 mr-2">
                      {item.title}
                    </Text>
                    {!item.read ? (
                      <View className="w-2.5 h-2.5 rounded-full bg-primary" />
                    ) : null}
                  </View>
                  <Text className="font-poppins text-[13px] text-muted mb-1.5">
                    {item.body}
                  </Text>
                  <Text className="font-poppins text-[11px] text-muted">
                    {new Date(item.created_at).toLocaleString()}
                  </Text>
                </View>
              </ContextMenu>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="notifications-off-outline"
              title={t('notifications.empty')}
            />
          }
        />
      )}
    </View>
  );
}
