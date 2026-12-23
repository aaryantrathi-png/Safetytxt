import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import type { ContextMenuItem } from '@/types/models';

interface ContextMenuProps {
  title?: string;
  items: ContextMenuItem[];
  children?: React.ReactNode;
  onPress?: () => void;
  showTriggerButton?: boolean;
  triggerAccessibilityLabel?: string;
}

export function ContextMenu({
  title,
  items,
  children,
  onPress,
  showTriggerButton = false,
  triggerAccessibilityLabel = 'Open context menu',
}: ContextMenuProps) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const { colors, themeVars } = useTheme();

  const openMenu = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setVisible(true);
  };

  const closeMenu = () => setVisible(false);

  const handleSelect = (item: ContextMenuItem) => {
    if (item.disabled) return;
    closeMenu();
    setTimeout(() => item.onPress(), 120);
  };

  return (
    <>
      {children ? (
        <Pressable
          onPress={onPress}
          onLongPress={openMenu}
          delayLongPress={260}
          className="relative"
        >
          {children}
          {showTriggerButton ? (
            <Pressable
              onPress={openMenu}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={triggerAccessibilityLabel}
              className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-surface/90 border border-border items-center justify-center"
            >
              <Ionicons name="ellipsis-horizontal" size={18} color={colors.text} />
            </Pressable>
          ) : null}
        </Pressable>
      ) : (
        <Pressable
          onPress={openMenu}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={triggerAccessibilityLabel}
          className="min-w-[48px] min-h-[48px] items-center justify-center rounded-full active:bg-subtle"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.text} />
        </Pressable>
      )}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable
          onPress={closeMenu}
          style={themeVars}
          className="flex-1 bg-black/50 justify-end"
          accessibilityLabel="Close menu"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            className="bg-surface rounded-t-[24px] px-4 pt-3 border-t border-border"
          >
            <View className="w-10 h-1 bg-border rounded-full self-center mb-3" />

            {title ? (
              <Text
                numberOfLines={2}
                className="font-poppins-semibold text-[15px] leading-[22px] text-ink px-2 pb-3 border-b border-border"
              >
                {title}
              </Text>
            ) : null}

            <View className="py-1">
              {items.map((item, idx) => (
                <Pressable
                  key={item.id}
                  onPress={() => handleSelect(item)}
                  disabled={item.disabled}
                  accessibilityRole="menuitem"
                  accessibilityLabel={item.label}
                  accessibilityState={{ disabled: item.disabled }}
                  className={`min-h-[48px] px-3 py-3 rounded-control flex-row items-center gap-3 active:bg-subtle ${
                    idx > 0 ? 'mt-0.5' : ''
                  } ${item.disabled ? 'opacity-40' : ''}`}
                >
                  {item.icon ? (
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={item.destructive ? colors.error : colors.text}
                    />
                  ) : null}
                  <Text
                    className={`font-poppins-medium text-[15px] leading-[21px] flex-1 ${
                      item.destructive ? 'text-error' : 'text-ink'
                    }`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={closeMenu}
              accessibilityRole="button"
              className="mt-2 min-h-[48px] rounded-control bg-subtle items-center justify-center active:opacity-80"
            >
              <Text className="font-poppins-semibold text-[15px] text-ink">
                Cancel
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
