import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';

export default function DeleteAccountScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();
  const [password, setPassword] = useState('');
  const [modalMode, setModalMode] = useState<'prompt' | 'support' | null>(null);

  const handleDelete = () => {
    if (!password) {
      setModalMode('prompt');
      return;
    }
    setModalMode('support');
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
              Your account will be deleted from our database. All courses will be deleted from your account.
            </Text>
          </View>

          <View className="bg-surface border border-border rounded-card p-4">
            <Input
              label="Confirm with your password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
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
          title="Delete account"
          variant="destructive"
          onPress={handleDelete}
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
        visible={modalMode === 'support'}
        tone="danger"
        eyebrow="ACCOUNT DELETION"
        title="Contact Support"
        message={`Self-service account deletion is not available in the API yet. Please call ${ENV.supportPhone} to request permanent account deletion.`}
        icon="call-outline"
        confirmLabel={`Call ${ENV.supportPhone}`}
        cancelLabel={t('common.cancel')}
        onConfirm={() => {
          setModalMode(null);
          Linking.openURL(`tel:${ENV.supportPhone.replace(/\s+/g, '')}`);
        }}
        onClose={() => setModalMode(null)}
      />
    </View>
  );
}
