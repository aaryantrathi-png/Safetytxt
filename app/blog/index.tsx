import React from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ENV } from '@/config/env';
import { useTheme } from '@/theme/useTheme';
import { usePublicPosts } from '@/hooks/queries/useContent';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { EmptyState, ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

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

export default function BlogListScreen() {
  const router = useRouter();
  const { colors, themeVars } = useTheme();
  const postsQuery = usePublicPosts();

  const posts = postsQuery.data?.pages.flatMap((p) => p.data ?? []) ?? [];

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel="Home" />

      {postsQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="READ THE REG"
            title="Safety Blog"
            subtitle="Compliance insights and fleet safety updates."
          />
          <LoadingState icon="newspaper-outline" message="Loading articles..." />
        </View>
      ) : postsQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="READ THE REG"
            title="Safety Blog"
            subtitle="Compliance insights and fleet safety updates."
          />
          <ErrorRetryState onRetry={() => postsQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={postsQuery.isRefetching}
              onRefresh={() => {
                void postsQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (postsQuery.hasNextPage && !postsQuery.isFetchingNextPage) {
              postsQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <PageTitleBlock
              eyebrow="READ THE REG"
              title="Safety Blog"
              subtitle="Compliance insights and fleet safety updates."
            />
          }
          renderItem={({ item }) => {
            const img = resolveMediaUrl(item.featured_image);
            return (
              <Pressable
                onPress={() => router.push(`/blog/${item.slug}` as never)}
                className="bg-surface border border-border rounded-card overflow-hidden mb-4 active:opacity-90"
              >
                {img ? (
                  <Image
                    source={{ uri: img }}
                    style={{ width: '100%', height: 170 }}
                    contentFit="cover"
                  />
                ) : null}

                <View className="p-4">
                  <View className="flex-row items-center justify-between gap-2 mb-1.5">
                    <Text className="font-poppins-semibold text-[10px] tracking-[1.1px] text-link-blue uppercase">
                      {item.author?.name || 'SafetyTXT'}
                    </Text>
                    {item.published_at ? (
                      <Text className="font-poppins text-[11px] text-muted">
                        {new Date(item.published_at).toLocaleDateString()}
                      </Text>
                    ) : null}
                  </View>

                  <Text
                    numberOfLines={2}
                    className="font-poppins-bold text-[16px] leading-[22px] text-ink mb-1.5"
                  >
                    {item.title}
                  </Text>

                  {item.excerpt ? (
                    <Text
                      numberOfLines={3}
                      className="font-poppins text-[13px] leading-[19px] text-muted"
                    >
                      {item.excerpt.trim()}
                    </Text>
                  ) : null}

                  <View className="flex-row items-center gap-1 mt-3">
                    <Text className="font-poppins-semibold text-[12px] text-link-blue">
                      Read article
                    </Text>
                    <Ionicons name="arrow-forward" size={13} color={colors.linkBlue} />
                  </View>
                </View>
              </Pressable>
            );
          }}
          ListFooterComponent={
            postsQuery.isFetchingNextPage ? (
              <View className="py-4">
                <LoadingState icon="newspaper-outline" message="Loading more articles..." />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon="newspaper-outline"
              title="No articles available."
              subtitle="Check back soon for safety updates."
            />
          }
        />
      )}
    </View>
  );
}
