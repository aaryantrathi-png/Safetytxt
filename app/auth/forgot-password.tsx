import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';
import {
  useRequestPasswordOtp,
  useResetPassword,
  useVerifyPasswordOtp,
} from '@/hooks/queries/useAuth';
import { ApiError } from '@/services/api/client';
import { useTheme } from '@/theme/useTheme';

type Step = 'request' | 'verify' | 'reset';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();

  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successOpen, setSuccessOpen] = useState(false);

  const requestOtpMutation = useRequestPasswordOtp();
  const verifyOtpMutation = useVerifyPasswordOtp();
  const resetPasswordMutation = useResetPassword();

  const handleRequestOtp = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setFieldErrors({});
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFieldErrors({ email: ['Please enter your email address.'] });
      return;
    }
    try {
      const res = await requestOtpMutation.mutateAsync({ email: trimmedEmail });
      setInfoMessage(res.message);
      setStep('verify');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to send reset code.');
      }
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setFieldErrors({});
    const trimmedOtp = otp.trim();
    if (trimmedOtp.length !== 6) {
      setFieldErrors({ otp: ['Enter the 6-digit reset code sent to your email.'] });
      return;
    }
    try {
      const res = await verifyOtpMutation.mutateAsync({
        email: email.trim(),
        otp: trimmedOtp,
      });
      if (res.valid) {
        setInfoMessage(res.message);
        setStep('reset');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Invalid or expired code.');
      }
    }
  };

  const handleResetPassword = async () => {
    setErrorMessage(null);
    setInfoMessage(null);
    setFieldErrors({});
    if (password.length < 8) {
      setFieldErrors({ password: ['Password must be at least 8 characters.'] });
      return;
    }
    if (password !== passwordConfirmation) {
      setFieldErrors({ password_confirmation: ['Passwords do not match.'] });
      return;
    }
    try {
      await resetPasswordMutation.mutateAsync({
        email: email.trim(),
        otp: otp.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccessOpen(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to reset password.');
      }
    }
  };

  const stepMeta: Record<Step, { eyebrow: string; subtitle: string }> = {
    request: {
      eyebrow: 'STEP 1 OF 3 • RESET CODE',
      subtitle: 'Enter your registered email address to receive a 6-digit verification code.',
    },
    verify: {
      eyebrow: 'STEP 2 OF 3 • VERIFY OTP',
      subtitle: `Enter the 6-digit code sent to ${email.trim()}. Valid for 15 minutes.`,
    },
    reset: {
      eyebrow: 'STEP 3 OF 3 • NEW PASSWORD',
      subtitle: 'Create a strong new password (minimum 8 characters) for your account.',
    },
  };

  return (
    <AuthShell
      eyebrow={stepMeta[step].eyebrow}
      title={t('auth.forgotTitle')}
      subtitle={stepMeta[step].subtitle}
      footer={
        <View className="flex-row justify-center items-center gap-1.5">
          <Text className="font-poppins text-[13px] text-muted">
            Remembered your password?
          </Text>
          <Pressable onPress={() => router.replace('/auth/login')}>
            <Text className="font-poppins-semibold text-[13px] text-ink underline">
              {t('auth.signIn')}
            </Text>
          </Pressable>
        </View>
      }
    >
      {/* Step progress indicator */}
      <View className="flex-row items-center gap-2 mb-4">
        {(['request', 'verify', 'reset'] as Step[]).map((s, idx) => {
          const active =
            s === step ||
            (step === 'verify' && idx === 0) ||
            (step === 'reset' && idx < 2);
          return (
            <View
              key={s}
              className={`flex-1 h-1.5 rounded-full ${
                active ? 'bg-primary' : 'bg-subtle'
              }`}
            />
          );
        })}
      </View>

      {infoMessage ? (
        <View className="bg-primary-soft border border-primary/40 rounded-xl px-3.5 py-2.5 mb-3.5 flex-row items-center gap-2">
          <Ionicons name="checkmark-circle-outline" size={16} color={colors.text} />
          <Text className="flex-1 font-poppins text-[12px] text-ink">{infoMessage}</Text>
        </View>
      ) : null}

      {errorMessage ? (
        <View className="bg-error-soft border border-error/30 rounded-xl px-3.5 py-2.5 mb-3.5 flex-row items-center gap-2">
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text className="flex-1 font-poppins text-[12px] text-error">{errorMessage}</Text>
        </View>
      ) : null}

      {step === 'request' ? (
        <View className="gap-3.5">
          <Input
            label={t('auth.email')}
            placeholder="student@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email?.[0]}
          />
          <Button
            title="Send 6-Digit Code"
            variant="primary"
            loading={requestOtpMutation.isPending}
            onPress={handleRequestOtp}
          />
        </View>
      ) : null}

      {step === 'verify' ? (
        <View className="gap-3.5">
          <Input
            label="6-Digit Verification Code"
            placeholder="123456"
            keyboardType="number-pad"
            maxLength={6}
            value={otp}
            onChangeText={setOtp}
            error={fieldErrors.otp?.[0]}
          />
          <Button
            title="Verify Code"
            variant="primary"
            loading={verifyOtpMutation.isPending}
            onPress={handleVerifyOtp}
          />
          <View className="flex-row items-center justify-between pt-1">
            <Pressable
              onPress={() => {
                setErrorMessage(null);
                setInfoMessage(null);
                setFieldErrors({});
                setStep('request');
              }}
            >
              <Text className="font-poppins-medium text-[12px] text-muted underline">
                Change email
              </Text>
            </Pressable>
            <Pressable
              onPress={handleRequestOtp}
              disabled={requestOtpMutation.isPending}
            >
              <Text className="font-poppins-semibold text-[12px] text-ink underline">
                {requestOtpMutation.isPending ? 'Sending...' : 'Resend code'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {step === 'reset' ? (
        <View className="gap-3.5">
          <Input
            label="New Password"
            placeholder="Minimum 8 characters"
            value={password}
            onChangeText={setPassword}
            isPassword
            error={fieldErrors.password?.[0]}
          />
          <Input
            label="Confirm New Password"
            placeholder="Re-enter new password"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            isPassword
            error={fieldErrors.password_confirmation?.[0] || fieldErrors.otp?.[0]}
          />
          <Button
            title="Reset Password"
            variant="primary"
            loading={resetPasswordMutation.isPending}
            onPress={handleResetPassword}
          />
        </View>
      ) : null}

      <ActionModal
        visible={successOpen}
        tone="success"
        eyebrow="PASSWORD UPDATED"
        title="Password Reset Successful"
        message="Your password has been reset successfully. You can now sign in with your new password."
        icon="checkmark-circle-outline"
        confirmLabel="Go to Sign In"
        onConfirm={() => {
          setSuccessOpen(false);
          router.replace('/auth/login');
        }}
        onClose={() => {
          setSuccessOpen(false);
          router.replace('/auth/login');
        }}
      />
    </AuthShell>
  );
}
