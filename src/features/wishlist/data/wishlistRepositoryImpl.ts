import { handleApiError } from '../../../core/api/apiError';
import { ApiResult, successResult } from '../../../core/api/apiResult';
import {
  ToggleWishlistParams,
  ToggleWishlistResult,
  WishlistItem,
} from '../domain/entities/wishlistItem';
import { WishlistRepository } from '../domain/repositories/wishlistRepository';
import { WishlistApi } from './wishlistApi';

export const wishlistRepository: WishlistRepository = {
  async getWishlist(): Promise<ApiResult<WishlistItem[]>> {
    try {
      const response = await WishlistApi.getWishlist();
      const items = Array.isArray(response.data) ? response.data : [];
      return successResult(items);
    } catch (error) {
      return handleApiError<WishlistItem[]>(error);
    }
  },

  async toggleWishlist(
    params: ToggleWishlistParams,
  ): Promise<ApiResult<ToggleWishlistResult>> {
    try {
      if (params.isCurrentlyLiked) {
        await WishlistApi.removeFromWishlist(params.productId);
      } else {
        await WishlistApi.addToWishlist(params.productId);
      }
      const updated = await WishlistApi.getWishlist();
      const items = Array.isArray(updated.data) ? updated.data : [];
      return successResult({
        productId: params.productId,
        added: !params.isCurrentlyLiked,
        items,
      });
    } catch (error) {
      return handleApiError<ToggleWishlistResult>(error);
    }
  },
};
