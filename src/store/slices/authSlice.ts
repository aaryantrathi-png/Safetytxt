import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { secureStorage } from '@/utils/secureStorage';
import type { UserProfile } from '@/types/models';

const TOKEN_KEY = 'safetytxt_auth_token';

export interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isHydrated: boolean;
  /** Incremented on login/logout/account switch so stale in-flight responses are discarded. */
  sessionEpoch: number;
  pendingRedirect: string | null;
  twoFactorChallenge: string | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
  isHydrated: false,
  sessionEpoch: 0,
  pendingRedirect: null,
  twoFactorChallenge: null,
};

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const token = await secureStorage.getItem(TOKEN_KEY);
  return { token: token ?? null };
});

export const persistSession = createAsyncThunk(
  'auth/persistSession',
  async (payload: { token: string; user?: UserProfile | null }) => {
    // Store only the token in Keychain / Keystore (avoids SecureStore 2KB limit on large user JSON)
    await secureStorage.setItem(TOKEN_KEY, payload.token);
    return payload;
  }
);

export const clearAuthSession = createAsyncThunk('auth/clearSession', async () => {
  await secureStorage.removeItem(TOKEN_KEY);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserProfile | null>) {
      state.user = action.payload;
    },
    setPendingRedirect(state, action: PayloadAction<string | null>) {
      state.pendingRedirect = action.payload;
    },
    setTwoFactorChallenge(state, action: PayloadAction<string | null>) {
      state.twoFactorChallenge = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.token = null;
        state.user = null;
        state.isHydrated = true;
      })
      .addCase(persistSession.fulfilled, (state, action) => {
        state.token = action.payload.token;
        if (action.payload.user !== undefined) {
          state.user = action.payload.user;
        }
        state.twoFactorChallenge = null;
        state.sessionEpoch += 1;
      })
      .addCase(clearAuthSession.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.pendingRedirect = null;
        state.twoFactorChallenge = null;
        state.sessionEpoch += 1;
      });
  },
});

export const { setUser, setPendingRedirect, setTwoFactorChallenge } = authSlice.actions;
export default authSlice.reducer;
