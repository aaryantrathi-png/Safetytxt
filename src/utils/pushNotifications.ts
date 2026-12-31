import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { secureStorage } from './secureStorage';
import { userService } from '@/services/api/user.service';

const PUSH_TOKEN_KEY = 'safetytxt_push_token';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getStoredPushToken(): Promise<string | null> {
  try {
    return await secureStorage.getItem(PUSH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setStoredPushToken(token: string): Promise<void> {
  try {
    await secureStorage.setItem(PUSH_TOKEN_KEY, token);
  } catch {
    // Ignore storage failure
  }
}

export async function clearStoredPushToken(): Promise<void> {
  try {
    await secureStorage.removeItem(PUSH_TOKEN_KEY);
  } catch {
    // Ignore storage failure
  }
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  if (!projectId) {
    return null;
  }

  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenResponse.data;
    if (token) {
      console.log('[Push] Generated Expo push token:', token);
      await setStoredPushToken(token);
      const platform = Platform.OS === 'ios' ? 'ios' : 'android';
      await userService.registerPushToken({ token, platform });
      console.log('[Push] POST /me/push-token succeeded for platform:', platform);
      return token;
    }
  } catch (err) {
    console.warn('[Push] Push token registration failed:', err);
  }
  return null;
}

export async function unregisterPushTokenFromServer(): Promise<void> {
  const token = await getStoredPushToken();
  if (!token) {
    return;
  }
  try {
    await userService.removePushToken(token);
  } catch {
    // Always clear local token even if server call fails
  }
  await clearStoredPushToken();
}

export function mapPushUrlToRoute(url?: string | null): string | null {
  if (!url) return null;
  const learnMatch = url.match(/\/student\/learn\/([^/?#]+)/);
  if (learnMatch?.[1]) {
    return `/learning/${learnMatch[1]}`;
  }
  if (url.includes('/student/courses') || url === '/student') {
    return '/(tabs)/my-course';
  }
  if (url.includes('/account')) {
    return '/(tabs)/profile';
  }
  if (url.includes('certificate')) {
    return '/certificates';
  }
  if (url.includes('order')) {
    return '/my-order';
  }
  if (url.includes('membership')) {
    return '/membership';
  }
  return '/notifications';
}
