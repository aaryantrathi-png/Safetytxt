import React from 'react';
import { Text, View } from 'react-native';

interface PageTitleBlockProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export function PageTitleBlock({
  eyebrow,
  title,
  subtitle,
  className = '',
}: PageTitleBlockProps) {
  return (
    <View className={`mb-4 ${className}`}>
      {eyebrow ? (
        <Text className="font-poppins-semibold text-[11px] tracking-[1.2px] text-muted uppercase mb-1">
          {eyebrow}
        </Text>
      ) : null}
      <Text className="font-poppins-bold text-[28px] leading-[34px] text-ink">
        {title}
      </Text>
      {subtitle ? (
        <Text className="font-poppins text-[14px] leading-[20px] text-muted mt-1">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
