import axios, { InternalAxiosRequestConfig } from 'axios';

import { ApiConstants } from './apiConstants';

let tokenProvider: (() => string | null) | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function configureApiClient(options: {
  getToken: () => string | null;
  onUnauthorized?: () => void;
}): void {
  tokenProvider = options.getToken;
  unauthorizedHandler = options.onUnauthorized ?? null;
}

export const apiClient = axios.create({
  baseURL: ApiConstants.baseUrl,
  timeout: ApiConstants.timeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenProvider ? tokenProvider() : null;
  if (token) {
    config.headers.set('token', token);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const requestUrl = axios.isAxiosError(error) ? error.config?.url ?? '' : '';
    const isAuthAttempt =
      requestUrl.includes('auth/signin') || requestUrl.includes('auth/signup');

    if (status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler();
    }

    return Promise.reject(error);
  },
);
