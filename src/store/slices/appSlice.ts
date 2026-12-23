import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { colorScheme } from 'nativewind';
import { secureStorage } from '@/utils/secureStorage';
import i18n from '@/i18n';
import type { LanguageCode } from '@/types/models';
import type { ThemeMode } from '@/theme/tokens';

const LOCALE_KEY = 'safetytxt_locale';
const THEME_KEY = 'safetytxt_theme_mode';
const SEARCH_HISTORY_KEY = 'safetytxt_search_history';
const AVATAR_KEY = 'safetytxt_local_avatar';
const MAX_SEARCH_HISTORY = 10;

export interface LocalAvatar {
  userId: number;
  uri: string;
}

export interface AppState {
  locale: LanguageCode;
  themeMode: ThemeMode;
  recentSearches: string[];
  unreadNotifications: number;
  localAvatar: LocalAvatar | null;
  isHydrated: boolean;
}

const initialState: AppState = {
  locale: 'en',
  themeMode: 'system',
  recentSearches: [],
  unreadNotifications: 0,
  localAvatar: null,
  isHydrated: false,
};

export const hydrateApp = createAsyncThunk('app/hydrate', async () => {
  try {
    const [savedLocale, savedTheme, savedHistory, savedAvatar] = await Promise.all([
      secureStorage.getItem(LOCALE_KEY),
      secureStorage.getItem(THEME_KEY),
      secureStorage.getItem(SEARCH_HISTORY_KEY),
      secureStorage.getItem(AVATAR_KEY),
    ]);
    const locale = (savedLocale as LanguageCode) || 'en';
    const themeMode: ThemeMode =
      savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system'
        ? savedTheme
        : 'system';
    await i18n.changeLanguage(locale);
    try {
      colorScheme.set(themeMode);
    } catch {
      // Ignore if nativewind colorScheme is unavailable
    }
    const recentSearches = savedHistory ? (JSON.parse(savedHistory) as string[]) : [];
    const localAvatar = savedAvatar ? (JSON.parse(savedAvatar) as LocalAvatar) : null;
    return { locale, themeMode, recentSearches, localAvatar };
  } catch {
    return {
      locale: 'en' as LanguageCode,
      themeMode: 'system' as ThemeMode,
      recentSearches: [] as string[],
      localAvatar: null as LocalAvatar | null,
    };
  }
});

export const saveLocalAvatar = createAsyncThunk(
  'app/saveLocalAvatar',
  async ({ userId, uri }: LocalAvatar) => {
    let persistentUri = uri;
    if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
      try {
        const dest = `${FileSystem.documentDirectory}profile-avatar-${userId}.jpg`;
        await FileSystem.copyAsync({ from: uri, to: dest });
        persistentUri = `${dest}?t=${Date.now()}`;
      } catch {
        persistentUri = uri;
      }
    }
    const payload: LocalAvatar = { userId, uri: persistentUri };
    await secureStorage.setItem(AVATAR_KEY, JSON.stringify(payload));
    return payload;
  }
);

export const changeThemeMode = createAsyncThunk(
  'app/changeThemeMode',
  async (mode: ThemeMode) => {
    try {
      colorScheme.set(mode);
    } catch {
      // Ignore
    }
    await secureStorage.setItem(THEME_KEY, mode);
    return mode;
  }
);

export const changeAppLocale = createAsyncThunk(
  'app/changeLocale',
  async (locale: LanguageCode) => {
    await i18n.changeLanguage(locale);
    await secureStorage.setItem(LOCALE_KEY, locale);
    return locale;
  }
);

export const addSearchTerm = createAsyncThunk(
  'app/addSearchTerm',
  async (query: string, { getState }) => {
    const trimmed = query.trim();
    const state = getState() as { app: AppState };
    if (!trimmed) return state.app.recentSearches;
    const filtered = state.app.recentSearches.filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase()
    );
    const updated = [trimmed, ...filtered].slice(0, MAX_SEARCH_HISTORY);
    await secureStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    return updated;
  }
);

export const removeSearchTerm = createAsyncThunk(
  'app/removeSearchTerm',
  async (query: string, { getState }) => {
    const state = getState() as { app: AppState };
    const updated = state.app.recentSearches.filter((item) => item !== query);
    await secureStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    return updated;
  }
);

export const clearSearchTerms = createAsyncThunk('app/clearSearchTerms', async () => {
  await secureStorage.removeItem(SEARCH_HISTORY_KEY);
  return [] as string[];
});

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setUnreadNotifications(state, action: PayloadAction<number>) {
      state.unreadNotifications = Math.max(0, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateApp.fulfilled, (state, action) => {
        state.locale = action.payload.locale;
        state.themeMode = action.payload.themeMode;
        state.recentSearches = action.payload.recentSearches;
        state.localAvatar = action.payload.localAvatar;
        state.isHydrated = true;
      })
      .addCase(hydrateApp.rejected, (state) => {
        state.isHydrated = true;
      })
      .addCase(saveLocalAvatar.fulfilled, (state, action) => {
        state.localAvatar = action.payload;
      })
      .addCase(changeThemeMode.fulfilled, (state, action) => {
        state.themeMode = action.payload;
      })
      .addCase(changeAppLocale.fulfilled, (state, action) => {
        state.locale = action.payload;
      })
      .addCase(addSearchTerm.fulfilled, (state, action) => {
        state.recentSearches = action.payload;
      })
      .addCase(removeSearchTerm.fulfilled, (state, action) => {
        state.recentSearches = action.payload;
      })
      .addCase(clearSearchTerms.fulfilled, (state) => {
        state.recentSearches = [];
      });
  },
});

export const { setUnreadNotifications } = appSlice.actions;
export default appSlice.reducer;
