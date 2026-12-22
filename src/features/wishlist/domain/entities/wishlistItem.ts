import { ProductDto } from '../../../home/data/dto/homeDto';

export type WishlistItem = ProductDto;

export interface ToggleWishlistParams {
  productId: string;
  isCurrentlyLiked: boolean;
}

export interface ToggleWishlistResult {
  productId: string;
  added: boolean;
  items: WishlistItem[];
}
