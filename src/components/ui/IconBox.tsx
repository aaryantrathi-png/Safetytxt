import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/useTheme';

export type IconBoxTone = 'yellow' | 'neutral' | 'danger' | 'primary';

interface IconBoxProps {
  icon: keyof typeof Ionicons.glyphMap;
  tone?: IconBoxTone;
  size?: number;
  iconSize?: number;
  className?: string;
}

export function IconBox({
  icon,
  tone = 'neutral',
  size = 42,
  iconSize = 20,
  className = '',
}: IconBoxProps) {
  const { colors } = useTheme();

  const toneMap: Record<IconBoxTone, { bg: string; color: string }> = {
    yellow: { bg: 'bg-primary-soft', color: colors.warning },
    primary: { bg: 'bg-primary', color: colors.onPrimary },
    neutral: { bg: 'bg-subtle', color: colors.mutedText },
    danger: { bg: 'bg-error-soft', color: colors.error },
  };

  const styles = toneMap[tone];
  return (
    <View
      style={{ width: size, height: size, borderRadius: 12 }}
      className={`items-center justify-center ${styles.bg} ${className}`}
    >
      <Ionicons name={icon} size={iconSize} color={styles.color} />
    </View>
  );
}
