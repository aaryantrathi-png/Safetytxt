import React, { useState } from 'react';
import { FlatList, Platform, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { COLORS } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { ENV } from '@/config/env';
import { useAppSelector } from '@/store/hooks';
import { useMyCertificates } from '@/hooks/queries/useCourses';
import type { CertificateSummary } from '@/types/models';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';
import {
  EmptyState,
  ErrorRetryState,
  LoadingState,
  SignInPromptCard,
} from '@/components/ui/StateViews';

export default function CertificatesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, themeVars } = useTheme();
  const token = useAppSelector((s) => s.auth.token);
  const certsQuery = useMyCertificates();
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [modalState, setModalState] = useState<{
    tone: 'success' | 'danger';
    title: string;
    message: string;
  } | null>(null);

  const handleDownload = async (cert: CertificateSummary) => {
    if (!token) return;
    setDownloadingId(cert.id);
    try {
      const url =
        cert.download_url ||
        `${ENV.apiBaseUrl}${ENV.apiPrefix}/certificates/${cert.id}/download`;

      if (Platform.OS === 'web') {
        await WebBrowser.openBrowserAsync(url);
        return;
      }

      const dest = `${FileSystem.cacheDirectory}certificate-${cert.certificate_number}.pdf`;
      const result = await FileSystem.downloadAsync(url, dest, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (result.status >= 400) {
        throw new Error(`Certificate download failed (HTTP ${result.status}).`);
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.uri, {
          mimeType: 'application/pdf',
          dialogTitle: cert.course?.title ?? 'SafetyTXT Certificate',
        });
      } else {
        setModalState({
          tone: 'success',
          title: 'Certificate Downloaded',
          message: `Saved to ${result.uri}`,
        });
      }
    } catch (err) {
      setModalState({
        tone: 'danger',
        title: t('common.errorGeneric'),
        message:
          err instanceof Error ? err.message : 'Unable to download certificate.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  if (!token) {
    return (
      <View style={themeVars} className="flex-1 bg-background">
        <PortalHeader variant="back" backLabel={t('profile.title')} />
        <View className="p-4">
          <SignInPromptCard onLogin={() => router.push('/auth/login')} />
        </View>
      </View>
    );
  }

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('profile.title')} />

      {certsQuery.isLoading ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="ACHIEVEMENTS"
            title="Certificates"
            subtitle="Download your completed training certificates."
          />
          <LoadingState icon="ribbon-outline" message="Loading certificates..." />
        </View>
      ) : certsQuery.isError ? (
        <View className="flex-1 px-4 pt-3">
          <PageTitleBlock
            eyebrow="ACHIEVEMENTS"
            title="Certificates"
            subtitle="Download your completed training certificates."
          />
          <ErrorRetryState onRetry={() => certsQuery.refetch()} />
        </View>
      ) : (
        <FlatList
          data={certsQuery.data ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={certsQuery.isRefetching}
              onRefresh={() => {
                void certsQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
          ListHeaderComponent={
            <PageTitleBlock
              eyebrow="ACHIEVEMENTS"
              title="Certificates"
              subtitle="Download your completed training certificates."
            />
          }
          renderItem={({ item }) => (
            <View className="bg-surface border border-border rounded-card overflow-hidden mb-3.5">
              <View className="bg-secondary px-4 py-3 flex-row items-center justify-between">
                <Text className="font-poppins-semibold text-[10px] tracking-[1.2px] text-primary uppercase">
                  VERIFIED CERTIFICATE
                </Text>
                <Ionicons name="ribbon-outline" size={16} color={colors.primary} />
              </View>
              <View className="p-4">
                <Text className="font-poppins-semibold text-[16px] text-ink mb-1">
                  {item.course?.title ?? 'Course Certificate'}
                </Text>
                <Text className="font-poppins text-[12px] text-muted mb-4">
                  #{item.certificate_number}
                  {item.issued_at
                    ? `  ·  ${new Date(item.issued_at).toLocaleDateString()}`
                    : ''}
                </Text>
                <Button
                  title="Download PDF"
                  variant="primary"
                  loading={downloadingId === item.id}
                  leftIcon={<Ionicons name="download-outline" size={17} color={colors.onPrimary} />}
                  onPress={() => handleDownload(item)}
                />
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="ribbon-outline"
              title="No certificates yet."
              subtitle="Complete a course and pass its quiz to earn a certificate."
            />
          }
        />
      )}

      <ActionModal
        visible={Boolean(modalState)}
        tone={modalState?.tone ?? 'danger'}
        eyebrow="CERTIFICATES"
        title={modalState?.title ?? ''}
        message={modalState?.message ?? ''}
        icon={
          modalState?.tone === 'success'
            ? 'checkmark-circle-outline'
            : 'alert-circle-outline'
        }
        confirmLabel={t('common.ok')}
        onConfirm={() => setModalState(null)}
        onClose={() => setModalState(null)}
      />
    </View>
  );
}
