import { configureStore } from '@reduxjs/toolkit';

import { configureApiClient } from '../core/api/apiClient';
import { authReducer, clearSession } from '../features/auth/state/authSlice';
import { cartReducer } from '../features/cart/state/cartSlice';
import { categoriesReducer } from '../features/categories/state/categoriesSlice';
import { homeReducer } from '../features/home/state/homeSlice';
import { productsReducer } from '../features/products/state/productsSlice';
import { wishlistReducer } from '../features/wishlist/state/wishlistSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    home: homeReducer,
    categories: categoriesReducer,
    products: productsReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
  },
});

configureApiClient({
  getToken: () => store.getState().auth.token,
  onUnauthorized: () => {
    store.dispatch(clearSession());
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
