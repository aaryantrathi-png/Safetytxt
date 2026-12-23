import React from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  className?: string;
}

export function Avatar({ uri, name = 'User', size = 44, className = '' }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        className={`bg-subtle border border-border ${className}`}
        accessibilityLabel={`${name} avatar`}
      />
    );
  }

  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className={`bg-primary items-center justify-center border border-border ${className}`}
      accessibilityLabel={`${name} avatar`}
    >
      <Text
        style={{ fontSize: Math.max(12, Math.round(size * 0.36)) }}
        className="font-poppins-semibold text-on-primary"
      >
        {initials || 'ST'}
      </Text>
    </View>
  );
}
