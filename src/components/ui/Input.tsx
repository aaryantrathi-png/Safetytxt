import React, { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/useTheme';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  isPassword?: boolean;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  isPassword = false,
  containerClassName = '',
  secureTextEntry,
  ...rest
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword || Boolean(secureTextEntry));

  return (
    <View className={`w-full ${containerClassName}`}>
      {label ? (
        <Text className="font-poppins-medium text-[13px] leading-[18px] text-ink mb-1.5">
          {label}
        </Text>
      ) : null}

      <View
        className={`min-h-[48px] flex-row items-center rounded-control px-3.5 bg-surface border ${
          error
            ? 'border-error'
            : focused
              ? 'border-secondary'
              : 'border-border'
        }`}
      >
        {leftIcon ? <View className="mr-2.5">{leftIcon}</View> : null}

        <TextInput
          className="flex-1 font-poppins text-[14px] text-ink py-2.5"
          placeholderTextColor={colors.mutedText}
          secureTextEntry={isPassword ? hidden : secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={10}
            className="min-w-[40px] min-h-[40px] items-center justify-center -mr-1.5"
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.mutedText}
            />
          </Pressable>
        ) : rightElement ? (
          <View className="ml-2">{rightElement}</View>
        ) : null}
      </View>

      {error ? (
        <Text className="font-poppins text-[12px] leading-[16px] text-error mt-1">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="font-poppins text-[12px] leading-[16px] text-muted mt-1">
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}
