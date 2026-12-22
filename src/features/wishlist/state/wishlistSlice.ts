import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { clearSession, logoutUser } from '../../auth/state/authSlice';
import { wishlistRepository } from '../data/wishlistRepositoryImpl';
import {
  ToggleWishlistParams,
  ToggleWishlistResult,
  WishlistItem,
} from '../domain/entities/wishlistItem';

export interface WishlistState {
  items: WishlistItem[];
  wishlistIds: string[];
  isLoading: boolean;
  mutatingProductId: string | null;
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  wishlistIds: [],
  isLoading: false,
  mutatingProductId: null,
  error: null,
};

export const fetchWishlist = createAsyncThunk<
  WishlistItem[],
  void,
  { rejectValue: string }
>('wishlist/fetch', async (_, { rejectWithValue }) => {
  const result = await wishlistRepository.getWishlist();
  if (!result.ok) {
    return rejectWithValue(result.error.message);
  }
  return result.data;
});

export const toggleWishlistItem = createAsyncThunk<
  ToggleWishlistResult,
  ToggleWishlistParams,
  { rejectValue: string }
>('wishlist/toggle', async (params, { rejectWithValue }) => {
  const result = await wishlistRepository.toggleWishlist(params);
  if (!result.ok) {
    return rejectWithValue(result.error.message);
  }
  return result.data;
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
        state.wishlistIds = action.payload.map((item) => item._id);
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load wishlist.';
      })
      .addCase(toggleWishlistItem.pending, (state, action) => {
        const { productId, isCurrentlyLiked } = action.meta.arg;
        state.mutatingProductId = productId;
        if (isCurrentlyLiked) {
          state.wishlistIds = state.wishlistIds.filter((id) => id !== productId);
          state.items = state.items.filter((item) => item._id !== productId);
        } else if (!state.wishlistIds.includes(productId)) {
          state.wishlistIds.push(productId);
        }
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        state.items = action.payload.items;
        state.wishlistIds = action.payload.items.map((item) => item._id);
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        const { productId, isCurrentlyLiked } = action.meta.arg;
        state.mutatingProductId = null;
        if (isCurrentlyLiked && !state.wishlistIds.includes(productId)) {
          state.wishlistIds.push(productId);
        } else if (!isCurrentlyLiked) {
          state.wishlistIds = state.wishlistIds.filter((id) => id !== productId);
        }
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const wishlistReducer = wishlistSlice.reducer;
