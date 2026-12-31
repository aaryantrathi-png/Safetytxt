import '../global.css';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme } from 'nativewind';
import * as Notifications from 'expo-notifications';
import { AppProviders } from '@/providers/AppProviders';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import {
  mapPushUrlToRoute,
  registerForPushNotificationsAsync,
} from '@/utils/pushNotifications';

function RootNavigator() {
  const router = useRouter();
  const { isDark, themeMode, colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const isHydrated = useAppSelector((s) => s.auth.isHydrated);

  useEffect(() => {
    try {
      colorScheme.set(themeMode);
    } catch {
      // Ignore
    }
  }, [themeMode]);

  // Register Expo Push Token with backend whenever authenticated
  useEffect(() => {
    if (!isHydrated || !token) return;
    void registerForPushNotificationsAsync();
  }, [isHydrated, token]);

  // Route to matching screen when user taps a push notification
  useEffect(() => {
    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null
    ) => {
      if (!response) return;
      const rawUrl = response.notification?.request?.content?.data?.url;
      const url = typeof rawUrl === 'string' ? rawUrl : null;
      const target = mapPushUrlToRoute(url);
      if (target) {
        router.push(target as Href);
      }
    };

    void Notifications.getLastNotificationResponseAsync().then((res) => {
      handleNotificationResponse(res);
    });

    const subscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        handleNotificationResponse(response);
      });

    return () => {
      subscription.remove();
    };
  }, [router]);

  return (
    <View
      style={[{ flex: 1, backgroundColor: colors.background }, themeVars]}
      className={isDark ? 'dark' : ''}
    >
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ animation: 'fade' }} />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="auth/forgot-password" />
        <Stack.Screen name="courses/[id]" />
        <Stack.Screen name="learning/[courseId]" />
        <Stack.Screen name="quiz-results/[courseId]/[quizId]" />
        <Stack.Screen name="my-order" />
        <Stack.Screen name="certificates" />
        <Stack.Screen name="membership" />
        <Stack.Screen name="assistant" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="blog/index" />
        <Stack.Screen name="blog/[slug]" />
        <Stack.Screen name="settings" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
