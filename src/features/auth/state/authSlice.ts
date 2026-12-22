import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { SecureStorage } from '../../../core/storage/secureStorage';
import { authRepository } from '../data/authRepositoryImpl';
import {
  AuthSession,
  AuthUser,
  LoginParams,
  RegisterParams,
} from '../domain/entities/authSession';

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
  isHydrating: true,
  isLoading: false,
  error: null,
};

export const hydrateAuth = createAsyncThunk<AuthSession | null>(
  'auth/hydrate',
  async () => {
    try {
      const [token, user] = await Promise.all([
        SecureStorage.getToken(),
        SecureStorage.getUser(),
      ]);

      if (token && user) {
        return { token, user };
      }

      if (token || user) {
        await SecureStorage.clearSession();
      }

      return null;
    } catch {
      await SecureStorage.clearSession();
      return null;
    }
  },
);

export const loginUser = createAsyncThunk<
  AuthSession,
  LoginParams,
  { rejectValue: string }
>('auth/login', async (params, { rejectWithValue }) => {
  const result = await authRepository.login(params);
  if (!result.ok) {
    return rejectWithValue(result.error.message);
  }

  try {
    await SecureStorage.saveSession(result.data.token, result.data.user);
  } catch {
    return rejectWithValue('Could not save your session. Please try again.');
  }

  return result.data;
});

export const registerUser = createAsyncThunk<
  AuthSession,
  RegisterParams,
  { rejectValue: string }
>('auth/register', async (params, { rejectWithValue }) => {
  const result = await authRepository.register(params);
  if (!result.ok) {
    return rejectWithValue(result.error.message);
  }

  try {
    await SecureStorage.saveSession(result.data.token, result.data.user);
  } catch {
    return rejectWithValue('Could not save your session. Please try again.');
  }

  return result.data;
});

export const logoutUser = createAsyncThunk<void>('auth/logout', async () => {
  await SecureStorage.clearSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    setSession(state, action: PayloadAction<AuthSession>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.error = null;
    },
    clearSession(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.pending, (state) => {
        state.isHydrating = true;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        if (action.payload) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
        }
        state.isHydrating = false;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.isHydrating = false;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Login failed. Please try again.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Registration failed. Please try again.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError, setSession, clearSession } = authSlice.actions;
export const authReducer = authSlice.reducer;
