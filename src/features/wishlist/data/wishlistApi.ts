import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import { ListResponseDto, ProductDto } from '../../home/data/dto/homeDto';

export interface WishlistMutationResponseDto {
  status?: string;
  message?: string;
  data?: string[];
}

export const WishlistApi = {
  async getWishlist(): Promise<ListResponseDto<ProductDto>> {
    const response = await apiClient.get<ListResponseDto<ProductDto>>(
      ApiEndpoints.wishlist,
    );
    return response.data;
  },

  async addToWishlist(productId: string): Promise<WishlistMutationResponseDto> {
    const response = await apiClient.post<WishlistMutationResponseDto>(
      ApiEndpoints.wishlist,
      { productId },
    );
    return response.data;
  },

  async removeFromWishlist(
    productId: string,
  ): Promise<WishlistMutationResponseDto> {
    const response = await apiClient.delete<WishlistMutationResponseDto>(
      ApiEndpoints.wishlistItem(productId),
    );
    return response.data;
  },
} as const;
