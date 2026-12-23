import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
} from 'react-native';
import { useTheme } from '@/theme/useTheme';

export type ButtonVariant =
  | 'primary'
  | 'auth'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'contact';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  useBrandFont?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string; spinner: string }> = {
  primary: {
    container: 'bg-primary active:bg-primary-pressed border border-primary',
    text: 'text-on-primary',
    spinner: '#111827',
  },
  auth: {
    container: 'bg-auth-accent active:bg-primary-pressed border border-auth-accent',
    text: 'text-on-primary',
    spinner: '#111827',
  },
  secondary: {
    container: 'bg-secondary active:bg-secondary-pressed border border-secondary',
    text: 'text-on-secondary',
    spinner: '#FFFFFF',
  },
  outline: {
    container: 'bg-surface active:bg-subtle border border-border',
    text: 'text-ink',
    spinner: '#111827',
  },
  ghost: {
    container: 'bg-transparent active:bg-subtle border border-transparent',
    text: 'text-ink',
    spinner: '#111827',
  },
  destructive: {
    container: 'bg-error active:opacity-85 border border-error',
    text: 'text-on-secondary',
    spinner: '#FFFFFF',
  },
  contact: {
    container: 'bg-contact-blue active:opacity-85 border border-contact-blue',
    text: 'text-on-secondary',
    spinner: '#FFFFFF',
  },
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = true,
  useBrandFont = false,
  className = '',
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const styles = VARIANT_CLASSES[variant];
  const spinnerColor =
    variant === 'outline' || variant === 'ghost' ? colors.text : styles.spinner;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={`min-h-[48px] px-5 py-3 rounded-control flex-row items-center justify-center ${
        fullWidth ? 'w-full' : ''
      } ${styles.container} ${isDisabled ? 'opacity-50' : ''} ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {leftIcon}
          <Text
            className={`text-[15px] leading-[20px] ${
              useBrandFont ? 'font-sniglet text-[17px]' : 'font-poppins-semibold'
            } ${styles.text}`}
          >
            {title}
          </Text>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}
