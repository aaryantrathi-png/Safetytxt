import React from 'react';
import { Linking, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { AuthShell } from '@/components/auth/AuthShell';
import { IconBox } from '@/components/ui/IconBox';
import { Button } from '@/components/ui/Button';
import { ENV } from '@/config/env';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <AuthShell
      eyebrow="ACCOUNT SUPPORT"
      title={t('auth.forgotTitle')}
      subtitle="Password resets are assisted directly by SafetyTXT support."
    >
      <View className="items-center mb-4">
        <IconBox icon="headset-outline" tone="yellow" size={52} iconSize={24} className="mb-3" />
        <Text className="font-poppins-semibold text-[16px] text-ink text-center">
          Need a password reset?
        </Text>
        <Text className="font-poppins text-[13px] leading-[20px] text-muted text-center mt-1.5">
          Self-service password reset is not available in the mobile API yet. Call our compliance support team at {ENV.supportPhone} for immediate assistance.
        </Text>
      </View>

      <View className="gap-2.5">
        <Button
          title={`Call ${ENV.supportPhone}`}
          variant="primary"
          leftIcon={<Ionicons name="call-outline" size={17} color="#111827" />}
          onPress={() => Linking.openURL(`tel:${ENV.supportPhone.replace(/\s+/g, '')}`)}
        />
        <Button
          title="Back to Sign In"
          variant="secondary"
          onPress={() => router.back()}
        />
      </View>
    </AuthShell>
  );
}
