import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useDeleteAccount } from '@/hooks/queries/useUser';
import { ApiError } from '@/services/api/client';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [modalMode, setModalMode] = useState<'prompt' | 'confirm' | 'error' | null>(null);
  const [errorText, setErrorText] = useState('');
  const deleteMutation = useDeleteAccount();

  const handleDeletePress = () => {
    setPasswordError(undefined);
    if (!password.trim()) {
      setModalMode('prompt');
      return;
    }
    setModalMode('confirm');
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(password);
      setModalMode(null);
      router.replace('/auth/login');
    } catch (err) {
      setModalMode(null);
      if (err instanceof ApiError) {
        const pwErr = err.fieldErrors?.password?.[0];
        if (pwErr) {
          setPasswordError(pwErr);
          return;
        }
        setErrorText(err.message);
      } else {
        setErrorText(err instanceof Error ? err.message : 'Unable to delete account.');
      }
      setModalMode('error');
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
            eyebrow="ACCOUNT MANAGEMENT"
            title="Delete account"
            subtitle="Please review what happens before you delete your account."
          />

          <View className="bg-error-soft border border-error/30 rounded-card p-4 mb-4">
            <View className="flex-row items-center gap-2 mb-1.5">
              <Ionicons name="warning-outline" size={18} color={colors.error} />
              <Text className="font-poppins-semibold text-[14px] text-error">
                This action is permanent
              </Text>
            </View>
            <Text className="font-poppins text-[13px] leading-[19px] text-error">
              Your account will be deleted from our database. All courses, progress, and certificates will be permanently removed.
            </Text>
          </View>

          <View className="bg-surface border border-border rounded-card p-4">
            <Input
              label="Confirm with your current password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (passwordError) setPasswordError(undefined);
              }}
              isPassword
              error={passwordError}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="bg-surface border-t border-border px-4 pt-3"
      >
        <Button
          title="Delete account"
          variant="destructive"
          loading={deleteMutation.isPending}
          onPress={handleDeletePress}
        />
      </View>

      <ActionModal
        visible={modalMode === 'prompt'}
        tone="danger"
        eyebrow="ACCOUNT MANAGEMENT"
        title={t('settings.deleteAccount')}
        message={t('settings.deleteConfirmPrompt')}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setModalMode(null)}
        onClose={() => setModalMode(null)}
      />

      <ActionModal
        visible={modalMode === 'confirm'}
        tone="danger"
        eyebrow="PERMANENT ACTION"
        title="Delete Account Permanently?"
        message="Are you sure you want to delete your SafetyTXT account? This action cannot be undone."
        icon="trash-outline"
        confirmLabel="Yes, Delete"
        cancelLabel={t('common.cancel')}
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setModalMode(null)}
      />

      <ActionModal
        visible={modalMode === 'error'}
        tone="danger"
        eyebrow="ACCOUNT MANAGEMENT"
        title={t('common.errorGeneric')}
        message={errorText}
        icon="alert-circle-outline"
        confirmLabel={t('common.ok')}
        onConfirm={() => setModalMode(null)}
        onClose={() => setModalMode(null)}
      />
    </View>
  );
}
