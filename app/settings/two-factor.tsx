import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/useTheme';
import { useAppSelector } from '@/store/hooks';
import {
  useConfirmTwoFactor,
  useDisableTwoFactor,
  useRegenerateRecoveryCodes,
  useStartTwoFactorSetup,
  useTwoFactorStatus,
} from '@/hooks/queries/useUser';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorRetryState, LoadingState } from '@/components/ui/StateViews';

export default function TwoFactorSettingsScreen() {
  const { t } = useTranslation();
  const { themeVars } = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const statusQuery = useTwoFactorStatus();
  const startSetup = useStartTwoFactorSetup();
  const confirmSetup = useConfirmTwoFactor();
  const regenCodes = useRegenerateRecoveryCodes();
  const disable2FA = useDisableTwoFactor();

  const [password, setPassword] = useState('');
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  const handleStart = async () => {
    if (!password) {
      Alert.alert('Password required', 'Enter your current password to continue.');
      return;
    }
    try {
      const res = await startSetup.mutateAsync(password);
      setSetupSecret(res.secret);
      setPassword('');
    } catch (err) {
      Alert.alert(t('common.errorGeneric'), err instanceof Error ? err.message : undefined);
    }
  };

  const handleConfirm = async () => {
    if (!confirmCode.trim()) return;
    try {
      const res = await confirmSetup.mutateAsync(confirmCode.trim());
      setRecoveryCodes(res.recovery_codes);
      setSetupSecret(null);
      setConfirmCode('');
    } catch (err) {
      Alert.alert(t('common.errorGeneric'), err instanceof Error ? err.message : undefined);
    }
  };

  const handleOpenAuthenticator = () => {
    if (!setupSecret) return;
    const label = encodeURIComponent(`SafetyTXT:${user?.email ?? 'account'}`);
    const url = `otpauth://totp/${label}?secret=${setupSecret}&issuer=SafetyTXT`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Secret Key', `Copy this secret into your authenticator app:\n\n${setupSecret}`);
    });
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('settings.title')} />

      {statusQuery.isLoading ? (
        <LoadingState icon="shield-checkmark-outline" message="Checking security status..." />
      ) : statusQuery.isError || !statusQuery.data ? (
        <ErrorRetryState onRetry={() => statusQuery.refetch()} />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
          <PageTitleBlock
            eyebrow="SECURITY"
            title="Two-step sign-in"
            subtitle="Protect your account with an authenticator app."
          />

          <View className="bg-surface border border-border rounded-card p-4 mb-4 flex-row items-center justify-between">
            <View>
              <Text className="font-poppins-semibold text-[15px] text-ink">
                Status
              </Text>
              {statusQuery.data.enabled ? (
                <Text className="font-poppins text-[12px] text-muted">
                  Recovery codes left: {statusQuery.data.recovery_codes_left}
                </Text>
              ) : null}
            </View>
            <Badge
              label={statusQuery.data.enabled ? 'Enabled' : 'Disabled'}
              tone={statusQuery.data.enabled ? 'success' : 'neutral'}
            />
          </View>

          {recoveryCodes ? (
            <View className="bg-surface border border-border rounded-card p-4 mb-4">
              <Text className="font-poppins-semibold text-[14px] text-ink mb-2">
                Save your recovery codes
              </Text>
              {recoveryCodes.map((code) => (
                <Text key={code} className="font-poppins text-[13px] text-muted py-0.5">
                  {code}
                </Text>
              ))}
            </View>
          ) : null}

          {!statusQuery.data.enabled ? (
            setupSecret ? (
              <View className="bg-surface border border-border rounded-card p-4 gap-3">
                <Text className="font-poppins-semibold text-[14px] text-ink">
                  Setup Secret: {setupSecret}
                </Text>
                <Button
                  title="Open Authenticator App"
                  variant="outline"
                  onPress={handleOpenAuthenticator}
                />
                <Input
                  label="6-digit code"
                  value={confirmCode}
                  onChangeText={setConfirmCode}
                  placeholder="123456"
                  keyboardType="number-pad"
                />
                <Button
                  title="Confirm & Enable"
                  variant="primary"
                  loading={confirmSetup.isPending}
                  onPress={handleConfirm}
                />
              </View>
            ) : (
              <View className="bg-surface border border-border rounded-card p-4 gap-3">
                <Input
                  label="Current password"
                  value={password}
                  onChangeText={setPassword}
                  isPassword
                  placeholder="Enter your password"
                />
                <Button
                  title="Enable Two-step Sign-in"
                  variant="secondary"
                  loading={startSetup.isPending}
                  onPress={handleStart}
                />
              </View>
            )
          ) : (
            <View className="bg-surface border border-border rounded-card p-4 gap-3">
              <Input
                label="Current password"
                value={password}
                onChangeText={setPassword}
                isPassword
                placeholder="Enter your password"
              />
              <Button
                title="Regenerate Recovery Codes"
                variant="outline"
                loading={regenCodes.isPending}
                onPress={async () => {
                  if (!password) return;
                  const res = await regenCodes.mutateAsync(password);
                  setRecoveryCodes(res.recovery_codes);
                }}
              />
              <Button
                title="Disable Two-step Sign-in"
                variant="destructive"
                loading={disable2FA.isPending}
                onPress={async () => {
                  if (!password) return;
                  await disable2FA.mutateAsync(password);
                  setPassword('');
                }}
              />
            </View>
          )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}
