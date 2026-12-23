import React from 'react';
import { Stack } from 'expo-router';

export default function SettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F3F5F8' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="general" />
      <Stack.Screen name="password" />
      <Stack.Screen name="language" />
      <Stack.Screen name="two-factor" />
      <Stack.Screen name="delete-account" />
    </Stack>
  );
}
