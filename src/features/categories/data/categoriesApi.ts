import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import {
  CategoryDto,
  ListResponseDto,
  SubcategoryDto,
} from '../../home/data/dto/homeDto';

export const CategoriesApi = {
  async getCategories(): Promise<ListResponseDto<CategoryDto>> {
    const response = await apiClient.get<ListResponseDto<CategoryDto>>(
      ApiEndpoints.categories,
    );
    return response.data;
  },

  async getAllSubcategories(): Promise<ListResponseDto<SubcategoryDto>> {
    const response = await apiClient.get<ListResponseDto<SubcategoryDto>>(
      ApiEndpoints.subcategories,
      { params: { limit: 100 } },
    );
    return response.data;
  },

  async getSubcategories(
    categoryId: string,
  ): Promise<ListResponseDto<SubcategoryDto>> {
    const response = await apiClient.get<ListResponseDto<SubcategoryDto>>(
      ApiEndpoints.subcategoriesByCategory(categoryId),
    );
    return response.data;
  },
} as const;
