export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AppError };

export interface AppError {
  kind: 'network' | 'server' | 'validation' | 'unauthorized' | 'cancelled' | 'unknown';
  message: string;
  statusCode?: number;
}

export function successResult<T>(data: T): ApiResult<T> {
  return { ok: true, data };
}

export function failureResult<T>(error: AppError): ApiResult<T> {
  return { ok: false, error };
}
