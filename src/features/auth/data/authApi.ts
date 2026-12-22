import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import { AuthResponseDto, LoginRequestDto, RegisterRequestDto } from './dto/authDto';

export const AuthApi = {
  async login(payload: LoginRequestDto): Promise<AuthResponseDto> {
    const response = await apiClient.post<AuthResponseDto>(ApiEndpoints.login, payload);
    return response.data;
  },

  async register(payload: RegisterRequestDto): Promise<AuthResponseDto> {
    const response = await apiClient.post<AuthResponseDto>(ApiEndpoints.register, payload);
    return response.data;
  },
} as const;
