import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { mapErrorToAppError } from '../../../core/api/apiError';
import { ProductDto } from '../../home/data/dto/homeDto';
import { ProductQueryParams, ProductsApi } from '../data/productsApi';

export interface ProductsState {
  items: ProductDto[];
  selectedProduct: ProductDto | null;
  isLoadingList: boolean;
  isLoadingDetails: boolean;
  listError: string | null;
  detailsError: string | null;
}

const initialState: ProductsState = {
  items: [],
  selectedProduct: null,
  isLoadingList: false,
  isLoadingDetails: false,
  listError: null,
  detailsError: null,
};

export const fetchProductsList = createAsyncThunk<
  ProductDto[],
  ProductQueryParams | undefined,
  { rejectValue: string }
>('products/fetchList', async (params, { rejectWithValue }) => {
  try {
    const res = await ProductsApi.getProducts(params);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

export const fetchProductDetails = createAsyncThunk<
  ProductDto,
  string,
  { rejectValue: string }
>('products/fetchDetails', async (productId, { rejectWithValue }) => {
  try {
    const res = await ProductsApi.getProductById(productId);
    if (!res.data) {
      return rejectWithValue('Product not found.');
    }
    return res.data;
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.detailsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsList.pending, (state) => {
        state.isLoadingList = true;
        state.listError = null;
      })
      .addCase(fetchProductsList.fulfilled, (state, action) => {
        state.isLoadingList = false;
        state.items = action.payload;
      })
      .addCase(fetchProductsList.rejected, (state, action) => {
        state.isLoadingList = false;
        state.listError = action.payload ?? 'Failed to load products.';
      })
      .addCase(fetchProductDetails.pending, (state) => {
        state.isLoadingDetails = true;
        state.detailsError = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.isLoadingDetails = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.isLoadingDetails = false;
        state.detailsError = action.payload ?? 'Failed to load product details.';
      });
  },
});

export const { clearSelectedProduct } = productsSlice.actions;
export const productsReducer = productsSlice.reducer;
