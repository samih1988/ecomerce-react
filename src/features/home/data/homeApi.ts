import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import { CategoryDto, ListResponseDto, ProductDto } from './dto/homeDto';

export const HomeApi = {
  async getCategories(): Promise<ListResponseDto<CategoryDto>> {
    const response = await apiClient.get<ListResponseDto<CategoryDto>>(
      ApiEndpoints.categories,
    );
    return response.data;
  },

  async getProducts(limit = 20): Promise<ListResponseDto<ProductDto>> {
    const response = await apiClient.get<ListResponseDto<ProductDto>>(
      ApiEndpoints.products,
      { params: { limit } },
    );
    return response.data;
  },
} as const;
