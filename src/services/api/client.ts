import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { ENV } from '@/config/env';
import { store } from '@/store';
import { clearAuthSession } from '@/store/slices/authSlice';

export class ApiError extends Error {
  status: number;
  reason?: string;
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    status = 500,
    reason?: string,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.reason = reason;
    this.fieldErrors = fieldErrors;
  }
}

export const apiClient = axios.create({
  baseURL: `${ENV.apiBaseUrl}${ENV.apiPrefix}`,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

interface TimedAxiosRequestConfig extends AxiosRequestConfig {
  metadata?: { startTime: number };
}

function sanitizeLogPayload(data: unknown): unknown {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) return data;
  const clone: Record<string, unknown> = { ...(data as Record<string, unknown>) };
  for (const key of ['password', 'password_confirmation', 'current_password', 'token']) {
    if (key in clone) {
      clone[key] = '***';
    }
  }
  return clone;
}

apiClient.interceptors.request.use((config) => {
  const state = store.getState();
  const token = state.auth.token;
  const locale = state.app.locale;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['x-client-locale'] = locale;

  if (__DEV__) {
    (config as TimedAxiosRequestConfig).metadata = { startTime: Date.now() };
    const method = (config.method ?? 'GET').toUpperCase();
    const fullUrl = `${config.baseURL ?? ''}${config.url ?? ''}`;
    console.log(`[API ->] ${method} ${fullUrl}`, {
      params: config.params ?? undefined,
      data: config.data ? sanitizeLogPayload(config.data) : undefined,
    });
  }

  return config;
});

interface LaravelErrorBody {
  message?: string;
  reason?: string;
  errors?: Record<string, string[]>;
}

apiClient.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      const cfg = response.config as TimedAxiosRequestConfig;
      const ms = cfg.metadata?.startTime ? Date.now() - cfg.metadata.startTime : 0;
      const method = (cfg.method ?? 'GET').toUpperCase();
      console.log(`[API <-] ${response.status} ${method} ${cfg.url ?? ''} (${ms}ms)`, response.data);
    }
    return response;
  },
  (error: AxiosError<LaravelErrorBody>) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    if (__DEV__) {
      const cfg = error.config as TimedAxiosRequestConfig | undefined;
      const ms = cfg?.metadata?.startTime ? Date.now() - cfg.metadata.startTime : 0;
      const method = (cfg?.method ?? 'GET').toUpperCase();
      console.warn(`[API ERR] ${status} ${method} ${cfg?.url ?? ''} (${ms}ms)`, data ?? error.message);
    }

    if (status === 401) {
      void store.dispatch(clearAuthSession());
    }

    let safeMessage = 'Request failed. Please try again.';
    if (status === 0) {
      safeMessage = 'Network error. Please check your connection.';
    } else if (status === 429) {
      safeMessage = 'Too many requests. Please wait a moment and try again.';
    } else if (data?.message && typeof data.message === 'string') {
      safeMessage = data.message;
    }

    return Promise.reject(
      new ApiError(safeMessage, status, data?.reason, data?.errors)
    );
  }
);

/**
 * Executes a request and discards its result if the auth session changed mid-flight.
 */
export async function requestWithSessionGuard<T>(
  config: AxiosRequestConfig
): Promise<T> {
  const epochAtStart = store.getState().auth.sessionEpoch;
  const response = await apiClient.request<T>(config);
  if (store.getState().auth.sessionEpoch !== epochAtStart) {
    throw new ApiError('Session changed during request.', 499, 'SESSION_CHANGED');
  }
  return response.data;
}
