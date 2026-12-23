import { vars } from 'nativewind';

export type ThemeMode = 'system' | 'light' | 'dark';

/**
 * SafetyTXT Design System Tokens (Light & Dark)
 */
export const LIGHT_COLORS = {
  primary: '#FBC815',
  primaryPressed: '#E6B409',
  primarySoft: '#FEF3C7',
  authAccent: '#FFC224',

  secondary: '#163345',
  secondaryPressed: '#0F2432',

  onPrimary: '#111827',
  onSecondary: '#FFFFFF',

  background: '#F3F5F8',
  surface: '#FFFFFF',
  subtleSurface: '#ECEEF2',
  border: '#E2E8F0',

  text: '#111827',
  mutedText: '#6B7280',
  inactiveTab: '#9CA3AF',
  inactiveTabLabel: '#6B7280',

  contactBlue: '#006FD6',
  contactBlueBright: '#008CFF',
  linkBlue: '#0550FF',
  websiteCyan: '#0EA5E9',

  success: '#16A34A',
  successSoft: '#EBFCE9',
  error: '#B4232C',
  errorSoft: '#FDECEC',
  warning: '#D97706',
  warningSoft: '#FEF6E7',

  progressGreen: '#36CE61',
  progressIndigo: '#626FE2',
  progressViolet: '#958CFF',
} as const;

export const DARK_COLORS = {
  primary: '#FBC815',
  primaryPressed: '#E6B409',
  primarySoft: '#3B2F08',
  authAccent: '#FFC224',

  secondary: '#1E3A5F',
  secondaryPressed: '#14283D',

  onPrimary: '#111827',
  onSecondary: '#FFFFFF',

  background: '#0B1120',
  surface: '#111827',
  subtleSurface: '#1E293B',
  border: '#263244',

  text: '#F8FAFC',
  mutedText: '#94A3B8',
  inactiveTab: '#64748B',
  inactiveTabLabel: '#94A3B8',

  contactBlue: '#2563EB',
  contactBlueBright: '#38BDF8',
  linkBlue: '#60A5FA',
  websiteCyan: '#38BDF8',

  success: '#22C55E',
  successSoft: '#0E2E1D',
  error: '#F87171',
  errorSoft: '#3A151B',
  warning: '#FBBF24',
  warningSoft: '#3B2F08',

  progressGreen: '#36CE61',
  progressIndigo: '#626FE2',
  progressViolet: '#958CFF',
} as const;

export type ThemeColors = typeof LIGHT_COLORS | typeof DARK_COLORS;

// Backwards-compatible default export for static references
export const COLORS = LIGHT_COLORS;

export const THEME_VARS = {
  light: vars({
    '--color-primary': '251 200 21',
    '--color-primary-pressed': '230 180 9',
    '--color-primary-soft': '254 243 199',
    '--color-auth-accent': '255 194 36',
    '--color-secondary': '22 51 69',
    '--color-secondary-pressed': '15 36 50',
    '--color-on-primary': '17 24 39',
    '--color-on-secondary': '255 255 255',
    '--color-background': '243 245 248',
    '--color-surface': '255 255 255',
    '--color-subtle': '236 238 242',
    '--color-border': '226 232 240',
    '--color-ink': '17 24 39',
    '--color-muted': '107 114 128',
    '--color-inactive-tab': '156 163 175',
    '--color-inactive-label': '107 114 128',
    '--color-contact-blue': '0 111 214',
    '--color-contact-blue-bright': '0 140 255',
    '--color-link-blue': '5 80 255',
    '--color-website-cyan': '14 165 233',
    '--color-success': '22 163 74',
    '--color-success-soft': '235 252 233',
    '--color-error': '180 35 44',
    '--color-error-soft': '253 236 236',
  }),
  dark: vars({
    '--color-primary': '251 200 21',
    '--color-primary-pressed': '230 180 9',
    '--color-primary-soft': '59 47 8',
    '--color-auth-accent': '255 194 36',
    '--color-secondary': '30 58 95',
    '--color-secondary-pressed': '20 40 61',
    '--color-on-primary': '17 24 39',
    '--color-on-secondary': '255 255 255',
    '--color-background': '11 17 32',
    '--color-surface': '17 24 39',
    '--color-subtle': '30 41 59',
    '--color-border': '38 50 68',
    '--color-ink': '248 250 252',
    '--color-muted': '148 163 184',
    '--color-inactive-tab': '100 116 139',
    '--color-inactive-label': '148 163 184',
    '--color-contact-blue': '37 99 235',
    '--color-contact-blue-bright': '56 189 248',
    '--color-link-blue': '96 165 250',
    '--color-website-cyan': '56 189 248',
    '--color-success': '34 197 94',
    '--color-success-soft': '14 46 29',
    '--color-error': '248 113 113',
    '--color-error-soft': '58 21 27',
  }),
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  gutter: 16,
  tabBarRadius: 24,
  cardRadius: 16,
  controlRadius: 12,
  touchTargetMin: 48,
} as const;

export const FONTS = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  brand: 'Sniglet_400Regular',
} as const;

export const TYPOGRAPHY = {
  pageTitle: { fontSize: 28, lineHeight: 34, fontFamily: FONTS.bold },
  sectionTitle: { fontSize: 18, lineHeight: 26, fontFamily: FONTS.semibold },
  cardTitle: { fontSize: 15, lineHeight: 22, fontFamily: FONTS.semibold },
  body: { fontSize: 14, lineHeight: 21, fontFamily: FONTS.regular },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontFamily: FONTS.regular },
  metadata: { fontSize: 12, lineHeight: 18, fontFamily: FONTS.regular },
  label: { fontSize: 13, lineHeight: 18, fontFamily: FONTS.medium },
} as const;
