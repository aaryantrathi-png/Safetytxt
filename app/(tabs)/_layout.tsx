import React from 'react';
import { Platform, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

function TabIcon({
  name,
  focused,
}: {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
}) {
  return (
    <View
      style={{
        width: 44,
        height: 32,
        borderRadius: 12,
        backgroundColor: focused ? 'rgba(251, 200, 21, 0.18)' : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons
        name={name}
        size={20}
        color={focused ? COLORS.primary : '#94A3B8'}
      />
    </View>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarItemStyle: {
          paddingTop: 6,
          paddingBottom: 4,
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarIconStyle: {
          width: 44,
          height: 32,
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.semibold,
          fontSize: 11,
          lineHeight: 14,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: isDark ? '#0F172A' : colors.secondary,
          borderTopWidth: 1,
          borderTopColor: isDark ? '#1E293B' : '#0F2432',
          height: 62 + bottomInset,
          paddingBottom: bottomInset,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.14,
              shadowRadius: 10,
            },
            android: {
              elevation: 10,
            },
          }),
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ focused }) => (
            <TabIcon name="home-outline" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: t('tabs.courses'),
          tabBarIcon: ({ focused }) => (
            <TabIcon name="book-outline" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-course"
        options={{
          title: 'My courses',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="play-circle-outline" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Chat',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="chatbubble-ellipses-outline" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ focused }) => (
            <TabIcon name="person-outline" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
