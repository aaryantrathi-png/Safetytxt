import React from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import { useMyOrders } from '@/hooks/queries/useMembership';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Badge } from '@/components/ui/Badge';
import {
  EmptyState,
  ErrorRetryState,
  LoadingState,
  SignInPromptCard,
} from '@/components/ui/StateViews';

export default function MyOrdersScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const ordersQuery = useMyOrders();

  const orders = ordersQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('profile.title')} />
        <View className="p-4">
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
      <PortalHeader variant="back" backLabel={t('profile.title')} />

      {ordersQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="ACCOUNT"
            title={t('profile.myOrders')}
            subtitle="View your order history."
          />
          <LoadingState icon="receipt-outline" message="Loading orders..." />
        </View>
      ) : ordersQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="ACCOUNT"
            title={t('profile.myOrders')}
            subtitle="View your order history."
          />
          <ErrorRetryState onRetry={() => ordersQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={ordersQuery.isRefetching}
              onRefresh={() => {
                void ordersQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (ordersQuery.hasNextPage && !ordersQuery.isFetchingNextPage) {
              ordersQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <PageTitleBlock
              eyebrow="ACCOUNT"
              title={t('profile.myOrders')}
              subtitle="View your order history."
            />
          }
          renderItem={({ item }) => (
            <View className="bg-surface border border-border rounded-card p-4 mb-3">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  {item.order_code}
                </Text>
                <Badge
                  label={item.status}
                  tone={item.status === 'success' ? 'success' : 'neutral'}
                />
              </View>
              {item.membership_level?.name ? (
                <Text className="font-poppins-medium text-[13px] text-ink mb-1">
                  {item.membership_level.name}
                </Text>
              ) : null}
              <View className="flex-row items-center justify-between">
                <Text className="font-poppins text-[12px] text-muted">
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
                <Text className="font-poppins-semibold text-[15px] text-ink">
                  {item.currency} {item.amount}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState icon="receipt-outline" title={t('profile.noOrders')} />
          }
        />
      )}
    </View>
  );
}
