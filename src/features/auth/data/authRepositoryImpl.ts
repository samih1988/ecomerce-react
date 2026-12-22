import { handleApiError } from '../../../core/api/apiError';
import { ApiResult, failureResult, successResult } from '../../../core/api/apiResult';
import { AuthSession, LoginParams, RegisterParams } from '../domain/entities/authSession';
import { AuthRepository } from '../domain/repositories/authRepository';
import { AuthApi } from './authApi';
import { AuthResponseDto } from './dto/authDto';

function mapAuthResponse(dto: AuthResponseDto, fallbackEmail: string, fallbackName?: string): ApiResult<AuthSession> {
  if (!dto.token || dto.token.trim().length === 0) {
    return failureResult({
      kind: 'server',
      message: 'Authentication token was not returned by the server.',
    });
  }

  return successResult({
    token: dto.token,
    user: {
      name: dto.user?.name?.trim() || fallbackName || 'Customer',
      email: dto.user?.email?.trim() || fallbackEmail,
      role: dto.user?.role,
    },
  });
}

export const authRepository: AuthRepository = {
  async login(params: LoginParams): Promise<ApiResult<AuthSession>> {
    try {
      const response = await AuthApi.login({
        email: params.email.trim(),
        password: params.password,
      });
      return mapAuthResponse(response, params.email.trim());
    } catch (error) {
      return handleApiError<AuthSession>(error);
    }
  },

  async register(params: RegisterParams): Promise<ApiResult<AuthSession>> {
    try {
      const response = await AuthApi.register({
        name: params.name.trim(),
        email: params.email.trim(),
        password: params.password,
        rePassword: params.rePassword,
        phone: params.phone.trim(),
      });
      return mapAuthResponse(response, params.email.trim(), params.name.trim());
    } catch (error) {
      return handleApiError<AuthSession>(error);
    }
  },
};
