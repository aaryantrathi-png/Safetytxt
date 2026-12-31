import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { saveLocalAvatar } from '@/store/slices/appSlice';
import {
  useRemoveProfilePhoto,
  useUpdateMe,
  useUploadProfilePhoto,
} from '@/hooks/queries/useUser';
import { ApiError } from '@/services/api/client';
import { PortalHeader } from '@/components/layout/PortalHeader';
import { PageTitleBlock } from '@/components/layout/PageTitleBlock';
import { Avatar } from '@/components/ui/Avatar';
import { IconBox } from '@/components/ui/IconBox';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ActionModal } from '@/components/ui/ActionModal';

export default function GeneralSettingsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { themeVars } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const localAvatar = useAppSelector((s) => s.app.localAvatar);
  const fallbackLocalUri =
    localAvatar && user?.id && localAvatar.userId === user.id && localAvatar.uri
      ? localAvatar.uri
      : null;
  const savedAvatarUri =
    user?.profile_photo_url !== undefined
      ? user.profile_photo_url
      : fallbackLocalUri;
  const updateMutation = useUpdateMe();
  const uploadPhotoMutation = useUploadProfilePhoto();
  const removePhotoMutation = useRemoveProfilePhoto();

  const nameParts = (user?.name ?? '').split(' ');
  const [description, setDescription] = useState(user?.bio ?? '');
  const [firstName, setFirstName] = useState(
    user?.first_name ?? nameParts[0] ?? ''
  );
  const [lastName, setLastName] = useState(
    user?.last_name ?? nameParts.slice(1).join(' ') ?? ''
  );
  const [nickname, setNickname] = useState(user?.nickname ?? user?.name ?? '');
  const [pickedImageUri, setPickedImageUri] = useState<string | null>(savedAvatarUri);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{
    tone: 'success' | 'danger';
    title: string;
    message: string;
  } | null>(null);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPickedImageUri(asset.uri);
      try {
        const res = await uploadPhotoMutation.mutateAsync({
          uri: asset.uri,
          name: asset.fileName ?? undefined,
          type: asset.mimeType ?? undefined,
        });
        setPickedImageUri(res.profile_photo_url ?? asset.uri);
        if (user?.id) {
          void dispatch(
            saveLocalAvatar({
              userId: user.id,
              uri: res.profile_photo_url ?? asset.uri,
            })
          );
        }
        setFeedbackModal({
          tone: 'success',
          title: 'Profile Photo Updated',
          message: 'Your profile photo has been uploaded.',
        });
      } catch (err) {
        setFeedbackModal({
          tone: 'danger',
          title: t('common.errorGeneric'),
          message:
            err instanceof Error ? err.message : 'Unable to upload profile photo.',
        });
      }
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await removePhotoMutation.mutateAsync();
      setPickedImageUri(null);
      if (user?.id) {
        void dispatch(saveLocalAvatar({ userId: user.id, uri: '' }));
      }
      setFeedbackModal({
        tone: 'success',
        title: 'Photo Removed',
        message: 'Your profile photo has been removed.',
      });
    } catch (err) {
      setFeedbackModal({
        tone: 'danger',
        title: t('common.errorGeneric'),
        message:
          err instanceof Error ? err.message : 'Unable to remove profile photo.',
      });
    }
  };

  const getFullName = () =>
    [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') ||
    nickname.trim() ||
    user?.name ||
    '';

  const handleSavePress = () => {
    setFieldErrors({});
    const fullName = getFullName();

    if (!fullName || !user?.email) {
      setFeedbackModal({
        tone: 'danger',
        title: t('settings.general'),
        message: 'Name is required.',
      });
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    const fullName = getFullName();
    if (!fullName || !user?.email) return;

    try {
      if (pickedImageUri && user.id && pickedImageUri !== savedAvatarUri) {
        await dispatch(saveLocalAvatar({ userId: user.id, uri: pickedImageUri }));
      }
      await updateMutation.mutateAsync({
        name: fullName,
        email: user.email,
        phone: user.phone ?? null,
        address: user.address ?? null,
      });
      setConfirmOpen(false);
      setFeedbackModal({
        tone: 'success',
        title: 'Profile Updated',
        message: 'Your profile details have been saved successfully.',
      });
    } catch (err) {
      setConfirmOpen(false);
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setFeedbackModal({
        tone: 'danger',
        title: t('common.errorGeneric'),
        message: err instanceof Error ? err.message : 'Unable to update profile.',
      });
    }
  };

  return (
    <View style={themeVars} className="flex-1 bg-background">
      <PortalHeader variant="back" backLabel={t('settings.title')} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <PageTitleBlock
            eyebrow="PROFILE SETTINGS"
            title={t('settings.general')}
            subtitle="Update your public profile information."
          />

          {/* Profile Photo Card */}
          <View className="bg-surface border border-border rounded-card p-3.5 mb-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <Avatar
                uri={user?.profile_photo_url ?? pickedImageUri}
                name={nickname || user?.name}
                size={44}
              />
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[14px] text-ink">
                  Profile photo
                </Text>
                <Text className="font-poppins text-[11px] text-muted">
                  JPG, PNG or WebP (max 4 MB)
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              {(user?.profile_photo_url || pickedImageUri) ? (
                <Pressable
                  onPress={handleRemoveAvatar}
                  disabled={removePhotoMutation.isPending || uploadPhotoMutation.isPending}
                  accessibilityRole="button"
                  className="px-3 py-2 rounded-xl bg-error-soft active:opacity-80"
                >
                  <Text className="font-poppins-semibold text-[12px] text-error">
                    {removePhotoMutation.isPending ? '...' : 'Remove'}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={pickAvatar}
                disabled={uploadPhotoMutation.isPending || removePhotoMutation.isPending}
                accessibilityRole="button"
                className="px-4 py-2 rounded-xl bg-subtle active:opacity-80"
              >
                <Text className="font-poppins-semibold text-[13px] text-ink">
                  {uploadPhotoMutation.isPending ? 'Uploading...' : 'Upload'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Form Card */}
          <View className="bg-surface border border-border rounded-card p-4 gap-3.5">
            <Input
              label="Biographical info"
              placeholder="Write a short bio"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
            <Input
              label={t('settings.firstName')}
              placeholder="Enter first name"
              value={firstName}
              onChangeText={setFirstName}
              error={fieldErrors.name?.[0]}
            />
            <Input
              label={t('settings.lastName')}
              placeholder="Enter last name"
              value={lastName}
              onChangeText={setLastName}
            />
            <Input
              label={t('settings.nickname')}
              placeholder="Enter nickname"
              value={nickname}
              onChangeText={setNickname}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        className="bg-surface border-t border-border px-4 pt-3"
      >
        <Button
          title="Save changes"
          variant="secondary"
          loading={updateMutation.isPending}
          onPress={handleSavePress}
        />
      </View>

      <ActionModal
        visible={confirmOpen}
        tone="primary"
        eyebrow="PROFILE SETTINGS"
        title="Confirm Profile Update"
        message="Save your updated profile information?"
        icon="person-outline"
        confirmLabel={t('common.confirm')}
        cancelLabel={t('common.cancel')}
        loading={updateMutation.isPending}
        onConfirm={handleConfirmSave}
        onClose={() => setConfirmOpen(false)}
      />

      <ActionModal
        visible={Boolean(feedbackModal)}
        tone={feedbackModal?.tone ?? 'success'}
        eyebrow="PROFILE SETTINGS"
        title={feedbackModal?.title ?? ''}
        message={feedbackModal?.message ?? ''}
        icon={
          feedbackModal?.tone === 'success'
            ? 'checkmark-circle-outline'
            : 'alert-circle-outline'
        }
        confirmLabel={t('common.done')}
        onConfirm={() => setFeedbackModal(null)}
        onClose={() => setFeedbackModal(null)}
      />
    </View>
  );
}
