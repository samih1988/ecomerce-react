import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabsParamList = {
  HomeTab: undefined;
  CategoriesTab: undefined;
  WishlistTab: undefined;
  ProfileTab: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabsParamList>;
  Products:
    | {
        categoryId?: string;
        subcategoryId?: string;
        title?: string;
      }
    | undefined;
  ProductDetails: {
    id: string;
  };
  Cart: undefined;
};
