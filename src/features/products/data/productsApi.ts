import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import {
  ItemResponseDto,
  ListResponseDto,
  ProductDto,
} from '../../home/data/dto/homeDto';

export interface ProductQueryParams {
  categoryId?: string;
  subcategoryId?: string;
  limit?: number;
}

export const ProductsApi = {
  async getProducts(
    params?: ProductQueryParams,
  ): Promise<ListResponseDto<ProductDto>> {
    const query: Record<string, string | number> = {
      limit: params?.limit ?? 40,
    };
    if (params?.categoryId) {
      query['category[in]'] = params.categoryId;
    }
    if (params?.subcategoryId) {
      query['subcategory[in]'] = params.subcategoryId;
    }

    const response = await apiClient.get<ListResponseDto<ProductDto>>(
      ApiEndpoints.products,
      { params: query },
    );
    return response.data;
  },

  async getProductById(productId: string): Promise<ItemResponseDto<ProductDto>> {
    const response = await apiClient.get<ItemResponseDto<ProductDto>>(
      ApiEndpoints.productById(productId),
    );
    return response.data;
  },
} as const;
