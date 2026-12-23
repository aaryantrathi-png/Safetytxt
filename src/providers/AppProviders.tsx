import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { Sniglet_400Regular } from '@expo-google-fonts/sniglet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from '@/store';
import { hydrateAuth } from '@/store/slices/authSlice';
import { hydrateApp } from '@/store/slices/appSlice';
import '@/i18n';

const LOGO_SCHOOL = require('../../assets/logo-school.png');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 15,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Sniglet_400Regular,
  });

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    Promise.all([
      store.dispatch(hydrateAuth()),
      store.dispatch(hydrateApp()),
    ]).finally(() => {
      setHydrated(true);
    });
  }, []);

  if (!fontsLoaded || !hydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#163345',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: '#FFFFFF',
            padding: 8,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
          }}
        >
          <Image
            source={LOGO_SCHOOL}
            style={{ width: 94, height: 94 }}
            contentFit="contain"
          />
        </View>
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: '700',
            letterSpacing: 0.4,
          }}
        >
          SafetyTXT
        </Text>
        <Text
          style={{
            color: '#FBC815',
            fontSize: 12,
            fontWeight: '600',
            letterSpacing: 1.4,
            textTransform: 'uppercase',
            marginTop: 4,
            marginBottom: 24,
          }}
        >
          Focus on Safety
        </Text>
        <ActivityIndicator size="small" color="#FBC815" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
