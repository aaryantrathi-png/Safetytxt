import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { AuthShell } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useRegister } from '@/hooks/queries/useAuth';
import { ApiError } from '@/services/api/client';
import { ENV } from '@/config/env';
import { useTheme } from '@/theme/useTheme';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const registerMutation = useRegister();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleRegister = async () => {
    setErrorMsg(null);
    setFieldErrors({});

    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t('auth.passwordMismatch'));
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg(t('auth.termsRequired'));
      return;
    }

    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: confirmPassword,
      });
      router.replace('/home');
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setErrorMsg(err instanceof Error ? err.message : t('common.errorGeneric'));
    }
  };

  return (
    <AuthShell
      eyebrow="NEW ACCOUNT"
      title="Create account."
      subtitle="Join SafetyTXT to start your compliance and safety courses."
      footer={
        <View className="flex-row items-center justify-center gap-1.5">
          <Text className="font-poppins text-[13px] text-muted">
            Already have an account?
          </Text>
          <Pressable onPress={() => router.replace('/auth/login')} hitSlop={8}>
            <Text className="font-poppins-semibold text-[13px] text-link-blue underline">
              {t('common.login')}
            </Text>
          </Pressable>
        </View>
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

      <View className="gap-3.5">
        <Input
          label={t('auth.firstName')}
          value={name}
          onChangeText={setName}
          placeholder="Sam Driver"
          error={fieldErrors.name?.[0]}
          leftIcon={<Ionicons name="person-outline" size={18} color={colors.mutedText} />}
        />
        <Input
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="sam@example.com"
          error={fieldErrors.email?.[0]}
          leftIcon={<Ionicons name="mail-outline" size={18} color={colors.mutedText} />}
        />
        <Input
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          isPassword
          placeholder="Minimum 8 characters"
          error={fieldErrors.password?.[0]}
          leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.mutedText} />}
        />
        <Input
          label={t('auth.confirmPassword')}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          isPassword
          placeholder="Re-enter password"
          leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.mutedText} />}
        />
      </View>

      <View className="flex-row items-center mt-4 mb-5 gap-2.5">
        <Pressable
          onPress={() => setAcceptedTerms((prev) => !prev)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: acceptedTerms }}
          className="min-w-[36px] min-h-[36px] items-center justify-center"
        >
          <View
            className={`w-6 h-6 rounded-md border items-center justify-center ${
              acceptedTerms
                ? 'bg-primary border-primary'
                : 'bg-surface border-border'
            }`}
          >
            {acceptedTerms ? (
              <Ionicons name="checkmark" size={16} color={colors.onPrimary} />
            ) : null}
          </View>
        </Pressable>

        <Pressable
          onPress={() => WebBrowser.openBrowserAsync(ENV.termsUrl)}
          className="flex-1"
        >
          <Text className="font-poppins text-[13px] text-ink">
            {t('auth.acceptTerms')}{' '}
            <Text className="text-link-blue font-poppins-semibold underline">Terms</Text>
          </Text>
        </Pressable>
      </View>

      <Button
        title={t('common.register')}
        variant="primary"
        rightIcon={<Ionicons name="arrow-forward" size={16} color={colors.onPrimary} />}
        loading={registerMutation.isPending}
        onPress={handleRegister}
      />
    </AuthShell>
  );
}
