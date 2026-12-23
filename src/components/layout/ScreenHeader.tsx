import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  useBrandFont?: boolean;
}

export function ScreenHeader({
  title,
  showBack = true,
  onBack,
  rightElement,
  useBrandFont = false,
}: ScreenHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  return (
    <View
      style={{ paddingTop: insets.top }}
      className="bg-surface border-b border-border"
    >
      <View className="h-[56px] px-4 flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-2">
          {showBack ? (
            <Pressable
              onPress={handleBack}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Back"
              className="min-w-[48px] min-h-[48px] -ml-2 items-center justify-center rounded-full active:bg-subtle"
            >
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </Pressable>
          ) : null}

          <Text
            numberOfLines={1}
            className={`flex-1 text-ink ${
              useBrandFont
                ? 'font-sniglet text-[22px] leading-[28px]'
                : 'font-poppins-semibold text-[18px] leading-[24px]'
            }`}
          >
            {title}
          </Text>
        </View>

        {rightElement ? <View className="flex-row items-center">{rightElement}</View> : null}
      </View>
    </View>
  );
}
