import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/useTheme';
import { Button } from './Button';

export type ActionModalTone = 'primary' | 'success' | 'danger';

interface ActionModalProps {
  visible: boolean;
  tone?: ActionModalTone;
  eyebrow?: string;
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ActionModal({
  visible,
  tone = 'primary',
  eyebrow = 'SAFETYTXT',
  title,
  message,
  icon = 'shield-checkmark-outline',
  confirmLabel,
  cancelLabel,
  loading = false,
  onConfirm,
  onClose,
}: ActionModalProps) {
  const { colors, themeVars } = useTheme();
  const isDanger = tone === 'danger';
  const isSuccess = tone === 'success';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
        style={themeVars}
        className="flex-1 bg-black/55 items-center justify-center px-5"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full max-w-[380px] bg-surface border border-border rounded-[24px] overflow-hidden"
        >
          {/* Branded Header Strip */}
          <View className="bg-secondary p-5 flex-row items-center gap-3.5">
            <View
              className={`w-12 h-12 rounded-2xl items-center justify-center ${
                isDanger
                  ? 'bg-error-soft'
                  : isSuccess
                    ? 'bg-success-soft'
                    : 'bg-primary'
              }`}
            >
              <Ionicons
                name={icon}
                size={24}
                color={
                  isDanger
                    ? colors.error
                    : isSuccess
                      ? colors.success
                      : colors.onPrimary
                }
              />
            </View>
            <View className="flex-1">
              <Text className="font-poppins-semibold text-[10px] tracking-[1.2px] text-primary uppercase mb-0.5">
                {eyebrow}
              </Text>
              <Text className="font-poppins-bold text-[18px] leading-[23px] text-white">
                {title}
              </Text>
            </View>
          </View>

          {/* Body & Actions */}
          <View className="p-5">
            <Text className="font-poppins text-[14px] leading-[21px] text-muted mb-5">
              {message}
            </Text>

            <View className="gap-2.5">
              <Button
                title={confirmLabel}
                variant={isDanger ? 'destructive' : 'primary'}
                loading={loading}
                rightIcon={
                  !isDanger ? (
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color={colors.onPrimary}
                    />
                  ) : undefined
                }
                onPress={onConfirm}
              />
              {cancelLabel ? (
                <Button
                  title={cancelLabel}
                  variant="outline"
                  onPress={onClose}
                />
              ) : null}
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
