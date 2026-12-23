import React from 'react';
import { View } from 'react-native';

interface ProgressBarProps {
  /** Progress percentage between 0 and 100 */
  percent: number;
  colorClass?: string;
  height?: number;
  className?: string;
}

export function ProgressBar({
  percent,
  colorClass = 'bg-primary',
  height = 8,
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={{ height }}
      className={`w-full bg-subtle rounded-full overflow-hidden ${className}`}
    >
      <View
        style={{ width: `${clamped}%`, height }}
        className={`rounded-full ${colorClass}`}
      />
    </View>
  );
}
