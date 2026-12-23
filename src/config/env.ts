/**
 * Typed environment configuration for SafetyTXT.
 * All environment-specific values are sourced from `.env`
 * via Expo's `EXPO_PUBLIC_*` mechanism and never hardcoded in components.
 */

const getEnv = (key: string, fallback = ''): string => {
  const value = process.env[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
};

export const ENV = {
  apiBaseUrl: getEnv('EXPO_PUBLIC_API_BASE_URL', 'https://3-214-243-62.sslip.io').replace(/\/+$/, ''),
  apiPrefix: getEnv('EXPO_PUBLIC_API_PREFIX', '/api/v1'),

  siteUrl: getEnv('EXPO_PUBLIC_SITE_URL', 'https://safetytxt.com'),
  contactUrl: getEnv('EXPO_PUBLIC_CONTACT_URL', 'https://safetytxt.com/contact/'),
  termsUrl: getEnv('EXPO_PUBLIC_TERMS_URL', 'https://safetytxt.com/terms-and-conditions/'),
  privacyUrl: getEnv('EXPO_PUBLIC_PRIVACY_URL', 'https://safetytxt.com/privacy-policy/'),
  supportPhone: getEnv('EXPO_PUBLIC_SUPPORT_PHONE', '+1 800 342 3023'),

  appScheme: getEnv('EXPO_PUBLIC_APP_SCHEME', 'safetytxt'),
  legacyScheme: getEnv('EXPO_PUBLIC_LEGACY_SCHEME', 'edumaapp'),
  appEnv: getEnv('EXPO_PUBLIC_APP_ENV', 'development') as 'development' | 'staging' | 'production',
} as const;

export const isDevBuild = ENV.appEnv === 'development' || __DEV__;
