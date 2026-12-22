import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { mapErrorToAppError } from '../../../core/api/apiError';
import { CategoryDto, ProductDto } from '../data/dto/homeDto';
import { HomeApi } from '../data/homeApi';

export interface HomeState {
  categories: CategoryDto[];
  products: ProductDto[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
}

const initialState: HomeState = {
  categories: [],
  products: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
};

interface HomePayload {
  categories: CategoryDto[];
  products: ProductDto[];
}

export const fetchHomeData = createAsyncThunk<
  HomePayload,
  { refresh?: boolean } | undefined,
  { rejectValue: string }
>('home/fetchData', async (_args, { rejectWithValue }) => {
  try {
    const [categoriesRes, productsRes] = await Promise.all([
      HomeApi.getCategories(),
      HomeApi.getProducts(20),
    ]);
    return {
      categories: Array.isArray(categoriesRes.data) ? categoriesRes.data : [],
      products: Array.isArray(productsRes.data) ? productsRes.data : [],
    };
  } catch (error) {
    return rejectWithValue(mapErrorToAppError(error).message);
  }
});

const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeData.pending, (state, action) => {
        if (action.meta.arg?.refresh) {
          state.isRefreshing = true;
        } else {
          state.isLoading = true;
        }
        state.error = null;
      })
      .addCase(fetchHomeData.fulfilled, (state, action) => {
        state.categories = action.payload.categories;
        state.products = action.payload.products;
        state.isLoading = false;
        state.isRefreshing = false;
        state.error = null;
      })
      .addCase(fetchHomeData.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.error = action.payload ?? 'Failed to load home data.';
      });
  },
});

export const homeReducer = homeSlice.reducer;
