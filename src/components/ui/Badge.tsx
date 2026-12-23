import React from 'react';
import { Text, View } from 'react-native';

export type BadgeTone = 'primary' | 'secondary' | 'success' | 'error' | 'neutral' | 'info';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, { bg: string; text: string }> = {
  primary: { bg: 'bg-primary', text: 'text-on-primary' },
  secondary: { bg: 'bg-secondary', text: 'text-on-secondary' },
  success: { bg: 'bg-success-soft', text: 'text-ink' },
  error: { bg: 'bg-error-soft', text: 'text-error' },
  neutral: { bg: 'bg-subtle', text: 'text-muted' },
  info: { bg: 'bg-subtle', text: 'text-link-blue' },
};

export function Badge({ label, tone = 'neutral', icon, className = '' }: BadgeProps) {
  const styles = TONE_CLASSES[tone];
  return (
    <View
      className={`px-2.5 py-1 rounded-full flex-row items-center gap-1 self-start ${styles.bg} ${className}`}
    >
      {icon}
      <Text className={`font-poppins-medium text-[11px] leading-[15px] ${styles.text}`}>
        {label}
      </Text>
    </View>
  );
}
