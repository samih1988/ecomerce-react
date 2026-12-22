import axios, { AxiosError, AxiosResponse } from 'axios';

import { AppError, ApiResult, failureResult } from './apiResult';

interface RouteErrorItem {
  msg?: unknown;
  param?: unknown;
}

interface RouteErrorPayload {
  message?: unknown;
  statusMsg?: unknown;
  errors?: RouteErrorItem | RouteErrorItem[] | Record<string, unknown>;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function extractErrorMessage(response?: AxiosResponse): string {
  if (!response) {
    return 'No response received from the server.';
  }

  const data = response.data as RouteErrorPayload | string | undefined;

  if (isNonEmptyString(data)) {
    return data.trim();
  }

  if (data && typeof data === 'object') {
    if (isNonEmptyString(data.message)) {
      return data.message.trim();
    }

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const firstError = data.errors[0];
      if (isNonEmptyString(firstError)) {
        return firstError.trim();
      }
      if (firstError && typeof firstError === 'object' && isNonEmptyString(firstError.msg)) {
        return firstError.msg.trim();
      }
    }

    if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) {
      const record = data.errors as Record<string, unknown>;
      if (isNonEmptyString(record.msg)) {
        return record.msg.trim();
      }
      const firstValue = Object.values(record)[0];
      if (Array.isArray(firstValue) && isNonEmptyString(firstValue[0])) {
        return firstValue[0].trim();
      }
      if (isNonEmptyString(firstValue)) {
        return firstValue.trim();
      }
    }

    if (isNonEmptyString(data.statusMsg)) {
      return data.statusMsg.trim();
    }
  }

  switch (response.status) {
    case 400:
      return 'Invalid request. Please check your entered details.';
    case 401:
      return 'Incorrect email or password, or your session has expired.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'An account with this email already exists.';
    case 429:
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      if (response.status >= 500) {
        return 'Server error. Please try again later.';
      }
      return response.statusText || 'Something went wrong. Please try again.';
  }
}

export function mapErrorToAppError(error: unknown): AppError {
  if (axios.isCancel(error)) {
    return {
      kind: 'cancelled',
      message: 'Request was cancelled.',
    };
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;

    if (
      axiosError.code === 'ECONNABORTED' ||
      axiosError.code === 'ETIMEDOUT' ||
      axiosError.message === 'Network Error' ||
      !axiosError.response
    ) {
      return {
        kind: 'network',
        message: 'No internet connection or request timed out. Please try again.',
      };
    }

    const statusCode = axiosError.response.status;
    const message = extractErrorMessage(axiosError.response);

    if (statusCode === 401) {
      return {
        kind: 'unauthorized',
        message,
        statusCode,
      };
    }

    if (statusCode === 400 || statusCode === 422) {
      return {
        kind: 'validation',
        message,
        statusCode,
      };
    }

    return {
      kind: 'server',
      message,
      statusCode,
    };
  }

  if (error instanceof Error && isNonEmptyString(error.message)) {
    return {
      kind: 'unknown',
      message: error.message.trim(),
    };
  }

  return {
    kind: 'unknown',
    message: 'Something went wrong. Please try again.',
  };
}

export function handleApiError<T>(error: unknown): ApiResult<T> {
  return failureResult(mapErrorToAppError(error));
}
