import React from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';

const LOGO_SCHOOL = require('../../../assets/logo-school.png');

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom + 24, 32),
          }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <View>
            {/* Branded Navy Slate Header */}
            <View
              style={{ paddingTop: insets.top + 12 }}
              className="bg-secondary px-4 pb-14 rounded-b-[28px]"
            >
              <View className="flex-row items-center justify-between mb-6">
                <Pressable
                  onPress={handleBack}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                  className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 items-center justify-center active:opacity-80"
                >
                  <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
                </Pressable>

                <View className="flex-row items-center gap-2.5">
                  <View className="w-12 h-12 rounded-full bg-white p-0.5 items-center justify-center border border-white/25 overflow-hidden">
                    <Image
                      source={LOGO_SCHOOL}
                      style={{ width: 44, height: 44 }}
                      contentFit="contain"
                    />
                  </View>
                  <View>
                    <Text className="font-poppins-semibold text-[13px] leading-[16px] text-white">
                      SafetyTXT
                    </Text>
                    <Text className="font-poppins-medium text-[9px] leading-[11px] text-primary tracking-widest uppercase">
                      FOCUS ON SAFETY
                    </Text>
                  </View>
                </View>
              </View>

              <Text className="font-poppins-semibold text-[11px] tracking-[1.4px] text-primary uppercase mb-1">
                {eyebrow}
              </Text>
              <Text className="font-poppins-bold text-[26px] leading-[32px] text-white">
                {title}
              </Text>
              <Text className="font-poppins text-[13px] leading-[19px] text-white/75 mt-1">
                {subtitle}
              </Text>
            </View>

            {/* Elevated White Form Card */}
            <View className="-mt-6 mx-4 bg-surface border border-border rounded-card p-5">
              {children}
            </View>

            {footer ? <View className="mt-5 px-4">{footer}</View> : null}
          </View>

          {/* Trust & Support Section directly below form (no middle gap) */}
          <View className="mt-6 px-4 gap-3">
            <View className="flex-row gap-2.5">
              <View className="flex-1 bg-surface border border-border rounded-card p-3 flex-row items-center gap-2.5">
                <View className="w-8 h-8 rounded-lg bg-primary-soft items-center justify-center">
                  <Ionicons name="shield-checkmark-outline" size={16} color={colors.warning} />
                </View>
                <View className="flex-1">
                  <Text className="font-poppins-semibold text-[11px] text-ink">
                    Verified Portal
                  </Text>
                  <Text className="font-poppins text-[10px] text-muted">
                    Encrypted session
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() =>
                  Linking.openURL(`tel:${ENV.supportPhone.replace(/\s+/g, '')}`)
                }
                className="flex-1 bg-surface border border-border rounded-card p-3 flex-row items-center gap-2.5 active:bg-subtle"
              >
                <View className="w-8 h-8 rounded-lg bg-subtle items-center justify-center">
                  <Ionicons name="call-outline" size={16} color={colors.text} />
                </View>
                <View className="flex-1">
                  <Text className="font-poppins-semibold text-[11px] text-ink">
                    Fleet Support
                  </Text>
                  <Text numberOfLines={1} className="font-poppins text-[10px] text-muted">
                    {ENV.supportPhone}
                  </Text>
                </View>
              </Pressable>
            </View>

            <View className="flex-row items-center justify-center gap-4 pt-1">
              <Pressable onPress={() => WebBrowser.openBrowserAsync(ENV.termsUrl)}>
                <Text className="font-poppins text-[11px] text-muted underline">
                  Terms of Service
                </Text>
              </Pressable>
              <Text className="text-muted text-[11px]">·</Text>
              <Pressable onPress={() => WebBrowser.openBrowserAsync(ENV.privacyUrl)}>
                <Text className="font-poppins text-[11px] text-muted underline">
                  Privacy Policy
                </Text>
              </Pressable>
              <Text className="text-muted text-[11px]">·</Text>
              <Pressable onPress={() => WebBrowser.openBrowserAsync(ENV.siteUrl)}>
                <Text className="font-poppins text-[11px] text-muted underline">
                  SafetyTXT.com
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
