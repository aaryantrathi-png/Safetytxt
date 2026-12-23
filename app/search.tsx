import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  addSearchTerm,
  clearSearchTerms,
  removeSearchTerm,
} from '@/store/slices/appSlice';

export default function CourseSearchScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();
  const params = useLocalSearchParams<{ q?: string }>();

  const dispatch = useAppDispatch();
  const recentSearches = useAppSelector((s) => s.app.recentSearches);

  const [query, setQuery] = useState(typeof params.q === 'string' ? params.q : '');

  const commitSearch = async (term: string) => {
    const trimmed = term.trim();
    if (trimmed) {
      await dispatch(addSearchTerm(trimmed));
    }
    router.navigate({
      pathname: '/(tabs)/courses',
      params: { q: trimmed },
    });
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <View
        style={{ paddingTop: insets.top + 8 }}
        className="bg-secondary px-4 pb-3 border-b border-border flex-row items-center gap-2"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          className="w-11 h-11 items-center justify-center rounded-xl bg-white/15 border border-white/20 active:opacity-80"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </Pressable>

        <View className="flex-1 min-h-[48px] px-3.5 rounded-control bg-surface border border-border flex-row items-center gap-2">
          <Ionicons name="search-outline" size={18} color={colors.mutedText} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
            onSubmitEditing={() => commitSearch(query)}
            placeholder={t('courses.searchCourses')}
            placeholderTextColor={colors.mutedText}
            className="flex-1 font-poppins text-[14px] text-ink py-2"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={10}
              accessibilityLabel={t('common.clear')}
            >
              <Ionicons name="close-circle" size={18} color={colors.mutedText} />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={() => commitSearch(query)}
          accessibilityRole="button"
          accessibilityLabel="Search"
          className="min-h-[48px] px-3.5 rounded-control bg-primary items-center justify-center active:opacity-85"
        >
          <Text className="font-poppins-semibold text-[13px] text-on-primary">
            Go
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 16 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
        {recentSearches.length > 0 ? (
          <View>
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-poppins-semibold text-[15px] text-ink">
                {t('courses.recentSearches')}
              </Text>
              <Pressable onPress={() => dispatch(clearSearchTerms())} hitSlop={8}>
                <Text className="font-poppins-medium text-[13px] text-link-blue">
                  {t('courses.clearHistory')}
                </Text>
              </Pressable>
            </View>

            <View className="gap-1">
              {recentSearches.map((term) => (
                <View
                  key={term}
                  className="min-h-[48px] flex-row items-center justify-between border-b border-border/60"
                >
                  <Pressable
                    onPress={() => commitSearch(term)}
                    className="flex-1 flex-row items-center gap-3 py-3"
                  >
                    <Ionicons name="time-outline" size={18} color={colors.mutedText} />
                    <Text className="font-poppins text-[14px] text-ink flex-1">
                      {term}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => dispatch(removeSearchTerm(term))}
                    hitSlop={10}
                    className="min-w-[40px] min-h-[40px] items-center justify-center"
                    accessibilityLabel={`Remove ${term}`}
                  >
                    <Ionicons name="close" size={18} color={colors.mutedText} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
