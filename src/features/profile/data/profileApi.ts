import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
}

export interface UpdateProfileResponseDto {
  message?: string;
  user?: {
    name?: string;
    email?: string;
    role?: string;
  };
}

export const ProfileApi = {
  async updateProfile(
    payload: UpdateProfilePayload,
  ): Promise<UpdateProfileResponseDto> {
    const response = await apiClient.put<UpdateProfileResponseDto>(
      ApiEndpoints.updateProfile,
      payload,
    );
    return response.data;
  },
} as const;
