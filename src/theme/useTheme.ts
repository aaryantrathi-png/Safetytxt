import { useColorScheme } from 'nativewind';
import { useAppSelector } from '@/store/hooks';
import { DARK_COLORS, LIGHT_COLORS, THEME_VARS } from './tokens';

export function useTheme() {
  const { colorScheme } = useColorScheme();
  const themeMode = useAppSelector((s) => s.app.themeMode);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && colorScheme === 'dark');

  return {
    isDark,
    themeMode,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    themeVars: isDark ? THEME_VARS.dark : THEME_VARS.light,
  };
}
