import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';

import { AppColors } from '../core/theme';
import { hydrateAuth } from '../features/auth/state/authSlice';
import { LoginScreen } from '../features/auth/ui/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/ui/screens/RegisterScreen';
import { SplashScreen } from '../features/auth/ui/screens/SplashScreen';
import { fetchCart } from '../features/cart/state/cartSlice';
import { CartScreen } from '../features/cart/ui/screens/CartScreen';
import { ProductDetailsScreen } from '../features/products/ui/screens/ProductDetailsScreen';
import { ProductListScreen } from '../features/products/ui/screens/ProductListScreen';
import { fetchWishlist } from '../features/wishlist/state/wishlistSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { MainTabsNavigator } from './MainTabsNavigator';
import { AppStackParamList, AuthStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isHydrating = useAppSelector((state) => state.auth.isHydrating);

  useEffect(() => {
    void dispatch(hydrateAuth());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      void dispatch(fetchCart());
      void dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  if (isHydrating) {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <SplashScreen />
      </>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle={isAuthenticated ? 'dark-content' : 'light-content'}
      />
      {isAuthenticated ? (
        <AppStack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: AppColors.background },
          }}
        >
          <AppStack.Screen name="MainTabs" component={MainTabsNavigator} />
          <AppStack.Screen name="Products" component={ProductListScreen} />
          <AppStack.Screen
            name="ProductDetails"
            component={ProductDetailsScreen}
          />
          <AppStack.Screen name="Cart" component={CartScreen} />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: AppColors.primary },
            animation: 'slide_from_right',
          }}
        >
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
