import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { usePublicCourseCatalog } from '@/hooks/queries/useCourses';
import type { CatalogSortOption } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { CourseCard } from '@/components/course/CourseCard';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

const SORT_OPTIONS: Array<{ key: CatalogSortOption; label: string }> = [
  { key: 'title', label: 'Title: A–Z' },
  { key: 'newest', label: 'Newest' },
];

export default function CoursesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();
  const params = useLocalSearchParams<{ q?: string }>();

  const paramQuery = typeof params.q === 'string' ? params.q : '';
  const [searchInput, setSearchInput] = useState(paramQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(paramQuery.trim());
  const [sort, setSort] = useState<CatalogSortOption>('title');
  const [layoutMode, setLayoutMode] = useState<1 | 2 | 3>(2);
  const [sortModalVisible, setSortModalVisible] = useState(false);

  useEffect(() => {
    setSearchInput(paramQuery);
    setDebouncedSearch(paramQuery.trim());
  }, [paramQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const cycleLayout = () => {
    setLayoutMode((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
  };

  const filters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      sort,
    }),
    [debouncedSearch, sort]
  );

  const catalogQuery = usePublicCourseCatalog(filters);
  const courses = catalogQuery.data?.items ?? [];

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSort('title');
    router.setParams({ q: '' });
  };

  const clearSearch = () => {
    setSearchInput('');
    setDebouncedSearch('');
    router.setParams({ q: '' });
  };

  const sortLabel = sort === 'title' ? 'Default' : 'Newest';

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="eyebrow" eyebrow="FOCUS ON SAFETY" rightAction="search" />

      <View className="px-4 pt-3 pb-3 bg-background">
        <PageTitleBlock
          eyebrow="TRAINING CATALOG"
          title={t('courses.title')}
          subtitle="Browse Focus on Safety courses."
        />

        {/* Inline Search Bar */}
        <View className="min-h-[46px] px-3.5 mb-3 rounded-xl bg-surface border border-border flex-row items-center gap-2">
          <Ionicons name="search-outline" size={18} color={colors.mutedText} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            returnKeyType="search"
            onSubmitEditing={() => setDebouncedSearch(searchInput.trim())}
            placeholder={t('courses.searchCourses')}
            placeholderTextColor={colors.mutedText}
            className="flex-1 font-poppins text-[14px] text-ink py-2"
          />
          {searchInput.length > 0 ? (
            <Pressable
              onPress={clearSearch}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t('common.clear')}
            >
              <Ionicons name="close-circle" size={18} color={colors.mutedText} />
            </Pressable>
          ) : null}
        </View>

        <View className="flex-row items-center justify-between gap-2">
          <View className="min-h-[38px] px-4 rounded-full bg-secondary items-center justify-center">
            <Text className="font-poppins-medium text-[12px] text-on-secondary">
              Focus on Safety
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={cycleLayout}
              accessibilityRole="button"
              accessibilityLabel={`Switch course layout, current ${layoutMode} column`}
              className="min-h-[38px] px-3 rounded-xl bg-surface border border-border flex-row items-center gap-1.5 active:bg-subtle"
            >
              <Ionicons
                name={
                  layoutMode === 1
                    ? 'list-outline'
                    : layoutMode === 2
                      ? 'grid-outline'
                      : 'apps-outline'
                }
                size={15}
                color={colors.text}
              />
              <Text className="font-poppins-semibold text-[12px] text-ink">
                {layoutMode === 1 ? 'List' : `${layoutMode}x`}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSortModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={t('courses.sortBy')}
              className="min-h-[38px] px-3 rounded-xl bg-surface border border-border flex-row items-center gap-1.5"
            >
              <Ionicons name="filter-outline" size={14} color={colors.mutedText} />
              <Text className="font-poppins-medium text-[12px] text-ink">
                Sort: {sortLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {catalogQuery.isLoading ? (
        <View className="flex-1 px-4">
          <LoadingState icon="library-outline" message="Loading training catalog..." />
        </View>
      ) : catalogQuery.isError ? (
        <View className="flex-1 px-4">
          <ErrorRetryState onRetry={() => catalogQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          key={`courses-col-${layoutMode}`}
          numColumns={layoutMode}
          columnWrapperStyle={
            layoutMode > 1 ? { gap: layoutMode === 2 ? 12 : 8 } : undefined
          }
          data={courses}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 110 }}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={catalogQuery.isRefetching}
              onRefresh={() => {
                void catalogQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (catalogQuery.hasNextPage && !catalogQuery.isFetchingNextPage) {
              catalogQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <View className={layoutMode > 1 ? 'flex-1' : 'w-full'}>
              <CourseCard
                course={item}
                variant={layoutMode === 1 ? 'vertical' : layoutMode === 2 ? 'grid2' : 'grid3'}
              />
            </View>
          )}
          ListFooterComponent={
            catalogQuery.isFetchingNextPage ? (
              <View className="py-4 items-center">
                <LoadingState icon="book-outline" message="Loading more courses..." />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              title={t('courses.noResults')}
              actionLabel={debouncedSearch || sort !== 'title' ? t('courses.resetFilters') : undefined}
              onAction={debouncedSearch || sort !== 'title' ? resetFilters : undefined}
            />
          }
        />
      )}

      {/* Sort Modal */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable
          onPress={() => setSortModalVisible(false)}
          style={themeVars}
          className="flex-1 bg-black/50 justify-end"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            className="bg-surface rounded-t-[24px] p-4"
          >
            <Text className="font-poppins-semibold text-[16px] text-ink mb-3 px-2">
              {t('courses.sortBy')}
            </Text>
            {SORT_OPTIONS.map((option) => {
              const active = sort === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => {
                    setSort(option.key);
                    setSortModalVisible(false);
                  }}
                  className={`min-h-[48px] px-3 rounded-control flex-row items-center justify-between ${
                    active ? 'bg-primary/20' : ''
                  }`}
                >
                  <Text
                    className={`font-poppins-medium text-[14px] ${
                      active ? 'text-ink font-poppins-semibold' : 'text-ink'
                    }`}
                  >
                    {option.label}
                  </Text>
                  {active ? (
                    <Ionicons name="checkmark" size={20} color={colors.text} />
                  ) : null}
                </Pressable>
              );
            })}
            <View className="mt-3">
              <Button
                title={t('common.close')}
                variant="outline"
                onPress={() => setSortModalVisible(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
