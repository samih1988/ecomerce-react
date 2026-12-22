import { apiClient } from '../../../core/api/apiClient';
import { ApiEndpoints } from '../../../core/api/apiEndpoints';
import { ProductDto } from '../../home/data/dto/homeDto';

export interface CartProductEntryDto {
  _id: string;
  count: number;
  price: number;
  product: ProductDto;
}

export interface CartResponseDto {
  status?: string;
  numOfCartItems?: number;
  data?: {
    _id?: string;
    totalCartPrice?: number;
    products?: CartProductEntryDto[];
  };
}

export const CartApi = {
  async getCart(): Promise<CartResponseDto> {
    const response = await apiClient.get<CartResponseDto>(ApiEndpoints.cart);
    return response.data;
  },

  async addToCart(productId: string): Promise<CartResponseDto> {
    const response = await apiClient.post<CartResponseDto>(ApiEndpoints.cart, {
      productId,
    });
    return response.data;
  },

  async updateItemQuantity(
    productId: string,
    count: number,
  ): Promise<CartResponseDto> {
    const response = await apiClient.put<CartResponseDto>(
      ApiEndpoints.cartItem(productId),
      { count },
    );
    return response.data;
  },

  async removeItem(productId: string): Promise<CartResponseDto> {
    const response = await apiClient.delete<CartResponseDto>(
      ApiEndpoints.cartItem(productId),
    );
    return response.data;
  },
} as const;
