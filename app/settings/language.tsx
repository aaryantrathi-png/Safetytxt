import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { changeAppLocale } from '@/store/slices/appSlice';
import type { LanguageCode } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';

export default function LanguageSettingsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { themeVars } = useTheme();
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.app.locale);
  const queryClient = useQueryClient();

  const [selected, setSelected] = useState<LanguageCode>(locale);
  const [updating, setUpdating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const selectedLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === selected);

  const handleConfirmUpdate = async () => {
    setUpdating(true);
    try {
      await dispatch(changeAppLocale(selected)).unwrap();
      queryClient.invalidateQueries();
      setConfirmOpen(false);
      setSuccessOpen(true);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('settings.title')} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        <PageTitleBlock
          eyebrow="PROFILE SETTINGS"
          title={t('settings.language')}
          subtitle="Choose the language used in the app."
        />

        <View className="bg-surface border border-border rounded-card overflow-hidden">
          {SUPPORTED_LANGUAGES.map((lang, idx) => {
            const active = selected === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setSelected(lang.code)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                className={`min-h-[58px] px-4 flex-row items-center justify-between active:bg-subtle ${
                  idx > 0 ? 'border-t border-border' : ''
                }`}
              >
                <Text
                  className={`text-[15px] text-ink ${
                    active ? 'font-poppins-semibold' : 'font-poppins'
                  }`}
                >
                  {lang.nativeLabel}
                </Text>

                {active ? (
                  <View className="w-6 h-6 rounded-full bg-secondary items-center justify-center">
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  </View>
                ) : (
                  <View className="w-6 h-6 rounded-full border border-[#C7CCD4] bg-surface" />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="bg-surface border-t border-border px-4 pt-3"
      >
        <Button
          title="Update language"
          variant="secondary"
          loading={updating}
          onPress={() => setConfirmOpen(true)}
        />
      </View>

      <ActionModal
        visible={confirmOpen}
        tone="primary"
        eyebrow="APP LANGUAGE"
        title="Confirm Language Change"
        message={`Switch app language to ${selectedLanguage?.label ?? selected} (${selectedLanguage?.nativeLabel ?? selected})?`}
        icon="globe-outline"
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        loading={updating}
        onConfirm={handleConfirmUpdate}
        onClose={() => setConfirmOpen(false)}
      />

      <ActionModal
        visible={successOpen}
        tone="success"
        eyebrow="APP LANGUAGE"
        title="Language Updated"
        message={`App language is now set to ${selectedLanguage?.label ?? selected}.`}
        icon="checkmark-circle-outline"
        confirmLabel={t('common.done')}
        onConfirm={() => setSuccessOpen(false)}
        onClose={() => setSuccessOpen(false)}
      />
    </View>
  );
}
