import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useUpdatePassword } from '@/hooks/queries/useUser';
import { ApiError } from '@/services/api/client';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function PasswordSettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { themeVars } = useTheme();
  const updatePasswordMutation = useUpdatePassword();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSave = async () => {
    setFieldErrors({});
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert(t('settings.password'), 'All password fields are required.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert(t('settings.password'), 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert(t('settings.password'), t('auth.passwordMismatch'));
      return;
    }

    try {
      const res = await updatePasswordMutation.mutateAsync({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmNewPassword,
      });
      Alert.alert(t('common.done'), res.message || 'Password updated.');
      router.back();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      Alert.alert(t('common.errorGeneric'), err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('settings.title')} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <PageTitleBlock
            eyebrow="PROFILE SETTINGS"
            title={t('settings.password')}
            subtitle="Change the password you use to sign in."
          />

          <View className="bg-surface border border-border rounded-card p-4 gap-4">
            <Input
              label={t('settings.currentPassword')}
              placeholder="Enter current password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              isPassword
              error={fieldErrors.current_password?.[0]}
            />
            <Input
              label={t('settings.newPassword')}
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChangeText={setNewPassword}
              isPassword
              error={fieldErrors.password?.[0]}
            />
            <Input
              label={t('settings.confirmNewPassword')}
              placeholder="Re-enter new password"
              value={confirmNewPassword}
              onChangeText={setConfirmNewPassword}
              isPassword
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="bg-surface border-t border-border px-4 pt-3"
      >
        <Button
          title="Save changes"
          variant="secondary"
          loading={updatePasswordMutation.isPending}
          onPress={handleSave}
        />
      </View>
    </View>
  );
}
