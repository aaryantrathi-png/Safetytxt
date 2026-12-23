import '../global.css';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme } from 'nativewind';
import { AppProviders } from '@/providers/AppProviders';
import { useTheme } from '@/theme/useTheme';

function RootNavigator() {
  const { isDark, themeMode, colors, themeVars } = useTheme();

  useEffect(() => {
    try {
      colorScheme.set(themeMode);
    } catch {
      // Ignore
    }
  }, [themeMode]);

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
