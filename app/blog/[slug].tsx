import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { ENV } from '@/config/env';
import { useTheme } from '@/theme/useTheme';
import { usePublicPostDetail } from '@/hooks/queries/useContent';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { RichCourseOverview } from '@/components/course/RichCourseOverview';
import { ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  let normalized = path.trim().replace(/\/storage\/+storage\//g, '/storage/');
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    return normalized
      .replace(/^https?:\/\/[^/]+\/storage\//, `${ENV.apiBaseUrl}/storage/`)
      .replace(/\/storage\/+storage\//g, '/storage/');
  }
  if (normalized.startsWith('/storage/')) {
    return `${ENV.apiBaseUrl}${normalized}`;
  }
  return `${ENV.apiBaseUrl}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

export default function BlogDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { themeVars } = useTheme();
  const postQuery = usePublicPostDetail(slug ?? '');

  if (postQuery.isLoading) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Safety Blog" />
        <LoadingState icon="newspaper-outline" message="Loading article..." />
      </View>
    );
  }

  if (postQuery.isError || !postQuery.data) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel="Safety Blog" />
        <ErrorRetryState onRetry={() => postQuery.refetch()} />
      </View>
    );
  }

  const post = postQuery.data;
  const imageUrl = resolveMediaUrl(post.featured_image);

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel="Safety Blog" />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {imageUrl ? (
          <View className="rounded-card overflow-hidden border border-border mb-4 bg-secondary">
            <Image
              source={{ uri: imageUrl }}
              style={{ width: '100%', height: 200 }}
              contentFit="cover"
            />
          </View>
        ) : null}

        <View className="mb-4">
          <View className="flex-row items-center justify-between gap-2 mb-1.5">
            <Text className="font-poppins-semibold text-[11px] tracking-[1.2px] text-link-blue uppercase">
              SAFETY BLOG
            </Text>
            {post.published_at ? (
              <Text className="font-poppins text-[12px] text-muted">
                {new Date(post.published_at).toLocaleDateString()}
              </Text>
            ) : null}
          </View>

          <Text className="font-poppins-bold text-[22px] leading-[29px] text-ink">
            {post.title}
          </Text>
        </View>

        {post.content ? (
          <RichCourseOverview html={post.content} />
        ) : post.excerpt ? (
          <View className="bg-surface border border-border rounded-card p-4">
            <Text className="font-poppins text-[14px] leading-[21px] text-muted">
              {post.excerpt}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
