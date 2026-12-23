import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';

const LOGO_SCHOOL = require('../../../assets/logo-school.png');

interface PortalHeaderProps {
  variant?: 'brand' | 'eyebrow' | 'back';
  eyebrow?: string;
  backLabel?: string;
  onBack?: () => void;
  rightAction?: 'notifications' | 'search' | 'none';
  rightElement?: React.ReactNode;
}

export function PortalHeader({
  variant = 'eyebrow',
  eyebrow = 'FOCUS ON SAFETY',
  backLabel = 'Courses',
  onBack,
  rightAction = 'none',
  rightElement,
}: PortalHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const unreadCount = useAppSelector((s) => s.app.unreadNotifications);
  const headerBg = isDark ? '#0F172A' : colors.secondary;
  const headerBorder = isDark ? '#1E293B' : '#0F2432';

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  return (
    <View
      style={[
        {
          paddingTop: insets.top + 8,
          backgroundColor: headerBg,
          borderBottomWidth: 1,
          borderBottomColor: headerBorder,
        },
        Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 8,
          },
          android: { elevation: 4 },
        }),
      ]}
      className="px-4 pb-3"
    >
      <View className="min-h-[44px] flex-row items-center justify-between gap-2">
        {variant === 'brand' ? (
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-12 h-12 rounded-full bg-white p-0.5 items-center justify-center border border-white/25 overflow-hidden">
              <Image
                source={LOGO_SCHOOL}
                style={{ width: 44, height: 44 }}
                contentFit="contain"
              />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1.5">
                <Text className="font-poppins-bold text-[16px] leading-[20px] text-white">
                  SafetyTXT
                </Text>
                <View className="px-1.5 py-0.5 rounded bg-primary">
                  <Text className="font-poppins-semibold text-[9px] tracking-[0.8px] text-on-primary uppercase">
                    PORTAL
                  </Text>
                </View>
              </View>
              <Text className="font-poppins-medium text-[11px] leading-[14px] text-white/75">
                Focus on Safety Training
              </Text>
            </View>
          </View>
        ) : variant === 'back' ? (
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Back to ${backLabel}`}
            className="flex-row items-center gap-2.5 py-0.5 flex-1 mr-1"
          >
            <View className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 items-center justify-center">
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </View>
            <Text
              numberOfLines={1}
              className="font-poppins-semibold text-[15px] text-white flex-1"
            >
              {backLabel}
            </Text>
          </Pressable>
        ) : (
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-12 h-12 rounded-full bg-white p-0.5 items-center justify-center border border-white/25 overflow-hidden">
              <Image
                source={LOGO_SCHOOL}
                style={{ width: 44, height: 44 }}
                contentFit="contain"
              />
            </View>
            <View className="flex-1">
              <Text className="font-poppins-bold text-[13px] leading-[16px] text-white">
                SafetyTXT
              </Text>
              <Text
                numberOfLines={1}
                className="font-poppins-semibold text-[10px] leading-[13px] tracking-[1.1px] text-primary uppercase"
              >
                {eyebrow}
              </Text>
            </View>
          </View>
        )}

        <View className="flex-row items-center gap-2">
          {rightElement}

          {rightAction === 'notifications' ? (
            <Pressable
              onPress={() => router.push('/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 items-center justify-center relative active:opacity-80"
            >
              <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
              {unreadCount > 0 ? (
                <View
                  style={{ borderColor: headerBg }}
                  className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-error items-center justify-center border-2"
                >
                  <Text className="font-poppins-bold text-[10px] leading-[12px] text-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ) : rightAction === 'search' ? (
            <Pressable
              onPress={() => router.push('/search')}
              accessibilityRole="button"
              accessibilityLabel="Search courses"
              className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 items-center justify-center active:opacity-80"
            >
              <Ionicons name="search-outline" size={20} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
