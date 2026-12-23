import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useLogin, useLoginTwoFactor } from '@/hooks/queries/useAuth';
import { ApiError } from '@/services/api/client';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPendingRedirect } from '@/store/slices/authSlice';
import { useTheme } from '@/theme/useTheme';

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const loginMutation = useLogin();
  const twoFactorMutation = useLoginTwoFactor();
  const dispatch = useAppDispatch();
  const pendingRedirect = useAppSelector((s) => s.auth.pendingRedirect);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challenge, setChallenge] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const finishAuthRedirect = () => {
    const target = pendingRedirect;
    dispatch(setPendingRedirect(null));
    if (target) {
      router.replace(target as never);
    } else {
      router.replace('/home');
    }
  };

  const handleLogin = async () => {
    setErrorMsg(null);
    setFieldErrors({});
    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    try {
      const result = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
      });
      if (result.twoFactorRequired) {
        setChallenge(result.challenge);
        return;
      }
      finishAuthRedirect();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setErrorMsg(err instanceof Error ? err.message : t('auth.invalidCredentials'));
    }
  };

  const handleTwoFactor = async () => {
    setErrorMsg(null);
    if (!challenge || !twoFactorCode.trim()) {
      setErrorMsg('Please enter your 6-digit authenticator or recovery code.');
      return;
    }

    try {
      await twoFactorMutation.mutateAsync({
        challenge,
        code: twoFactorCode.trim(),
      });
      finishAuthRedirect();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid verification code.');
    }
  };

  return (
    <AuthShell
      eyebrow={challenge ? 'TWO-STEP VERIFICATION' : 'LEARNER PORTAL'}
      title={challenge ? 'Verify your identity' : 'Welcome back.'}
      subtitle={
        challenge
          ? 'Enter the 6-digit code from your authenticator app or a recovery code.'
          : 'Sign in to access your safety courses and certificates.'
      }
      footer={
        !challenge ? (
          <View className="flex-row items-center justify-center gap-1.5">
            <Text className="font-poppins text-[13px] text-muted">
              New to SafetyTXT?
            </Text>
            <Pressable onPress={() => router.push('/auth/register')} hitSlop={8}>
              <Text className="font-poppins-semibold text-[13px] text-link-blue underline">
                Create an account
              </Text>
            </Pressable>
          </View>
        ) : undefined
      }
    >
      {errorMsg ? (
        <View className="bg-error-soft border border-error/30 rounded-control p-3.5 mb-4 flex-row items-center gap-2.5">
          <Ionicons name="alert-circle" size={18} color={colors.error} />
          <Text className="font-poppins text-[13px] text-error flex-1">
            {errorMsg}
          </Text>
        </View>
      ) : null}

      {challenge ? (
        <View className="gap-4">
          <Input
            label="Verification code"
            value={twoFactorCode}
            onChangeText={setTwoFactorCode}
            autoCapitalize="none"
            keyboardType="default"
            placeholder="123456"
            onSubmitEditing={handleTwoFactor}
            leftIcon={<Ionicons name="key-outline" size={18} color={colors.mutedText} />}
          />

          <Button
            title="Verify & Sign In"
            variant="primary"
            rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
            loading={twoFactorMutation.isPending}
            onPress={handleTwoFactor}
          />

          <Pressable
            onPress={() => {
              setChallenge(null);
              setTwoFactorCode('');
              setErrorMsg(null);
            }}
            className="self-center py-2"
          >
            <Text className="font-poppins-medium text-[13px] text-muted">
              Back to sign in
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="gap-4">
          <Input
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            placeholder="student@example.com"
            error={fieldErrors.email?.[0]}
            leftIcon={<Ionicons name="mail-outline" size={18} color={colors.mutedText} />}
          />

          <Input
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            isPassword
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            placeholder="••••••••"
            error={fieldErrors.password?.[0]}
            leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.mutedText} />}
          />

          <Pressable
            onPress={() => router.push('/auth/forgot-password')}
            className="self-end py-1"
            accessibilityRole="link"
          >
            <Text className="font-poppins-medium text-[13px] text-link-blue">
              {t('auth.forgotPassword')}
            </Text>
          </Pressable>

          <Button
            title={t('common.login')}
            variant="primary"
            rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
            loading={loginMutation.isPending}
            onPress={handleLogin}
          />
        </View>
      )}
    </AuthShell>
  );
}
