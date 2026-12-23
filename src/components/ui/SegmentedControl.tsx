import React from 'react';
import { Pressable, Text, View } from 'react-native';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <View
      className={`bg-subtle p-1 rounded-xl flex-row items-center ${className}`}
      accessibilityRole="tablist"
    >
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className={`flex-1 min-h-[38px] rounded-lg items-center justify-center px-2 ${
              active ? 'bg-surface' : 'bg-transparent'
            }`}
          >
            <Text
              numberOfLines={1}
              className={`text-[12px] ${
                active
                  ? 'font-poppins-semibold text-ink'
                  : 'font-poppins-medium text-muted'
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
