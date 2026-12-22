import { ApiResult } from '../../../../core/api/apiResult';
import {
  ToggleWishlistParams,
  ToggleWishlistResult,
  WishlistItem,
} from '../entities/wishlistItem';

export interface WishlistRepository {
  getWishlist(): Promise<ApiResult<WishlistItem[]>>;
  toggleWishlist(
    params: ToggleWishlistParams,
  ): Promise<ApiResult<ToggleWishlistResult>>;
}
