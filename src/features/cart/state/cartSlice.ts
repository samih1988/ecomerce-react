import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { mapErrorToAppError } from '../../../core/api/apiError';
import { logoutUser, clearSession } from '../../auth/state/authSlice';
import { CartApi, CartProductEntryDto, CartResponseDto } from '../data/cartApi';

export interface CartState {
  items: CartProductEntryDto[];
  totalCartPrice: number;
  numOfCartItems: number;
  isLoading: boolean;
  mutatingProductId: string | null;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  totalCartPrice: 0,
  numOfCartItems: 0,
  isLoading: false,
  mutatingProductId: null,
  error: null,
};

function applyCartResponse(state: CartState, payload: CartResponseDto): void {
  const products = Array.isArray(payload.data?.products)
    ? payload.data.products.filter(
        (entry) => entry && typeof entry.product === 'object' && entry.product !== null,
      )
    : [];
  state.items = products;
  state.totalCartPrice = payload.data?.totalCartPrice ?? 0;
  state.numOfCartItems = payload.numOfCartItems ?? products.length;
  state.error = null;
}

export const fetchCart = createAsyncThunk<
  CartResponseDto,
  void,
  { rejectValue: string }
>('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    return await CartApi.getCart();
  } catch (error) {
    const appError = mapErrorToAppError(error);
    if (appError.statusCode === 404) {
      return { numOfCartItems: 0, data: { totalCartPrice: 0, products: [] } };
    }
    return rejectWithValue(appError.message);
  }
});

export const addToCart = createAsyncThunk<
  CartResponseDto,
  { productId: string; quantity?: number },
  { rejectValue: string }
>('cart/add', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    await CartApi.addToCart(productId);
    if (quantity && quantity > 1) {
      return await CartApi.updateItemQuantity(productId, quantity);
    }
    return await CartApi.getCart();
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

export const updateCartQuantity = createAsyncThunk<
  CartResponseDto,
  { productId: string; count: number },
  { rejectValue: string }
>('cart/updateQuantity', async ({ productId, count }, { rejectWithValue }) => {
  try {
    return await CartApi.updateItemQuantity(productId, count);
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

export const removeFromCart = createAsyncThunk<
  CartResponseDto,
  string,
  { rejectValue: string }
>('cart/remove', async (productId, { rejectWithValue }) => {
  try {
    return await CartApi.removeItem(productId);
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        applyCartResponse(state, action.payload);
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load cart.';
      })
      .addCase(addToCart.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg.productId;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartResponse(state, action.payload);
      })
      .addCase(addToCart.rejected, (state) => {
        state.mutatingProductId = null;
      })
      .addCase(updateCartQuantity.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg.productId;
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartResponse(state, action.payload);
      })
      .addCase(updateCartQuantity.rejected, (state) => {
        state.mutatingProductId = null;
      })
      .addCase(removeFromCart.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartResponse(state, action.payload);
      })
      .addCase(removeFromCart.rejected, (state) => {
        state.mutatingProductId = null;
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const cartReducer = cartSlice.reducer;
