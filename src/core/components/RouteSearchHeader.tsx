import { NavigationProp, useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppStackParamList } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { AppAssets } from '../constants/appAssets';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme';

interface RouteSearchHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCartPress?: () => void;
  placeholder?: string;
}

export function RouteSearchHeader({
  searchQuery,
  onSearchChange,
  onCartPress,
  placeholder = 'what do you search for?',
}: RouteSearchHeaderProps) {
  const cartCount = useAppSelector((state) => state.cart.numOfCartItems);
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const handleCartPress = () => {
    if (onCartPress) {
      onCartPress();
      return;
    }
    navigation.navigate('Cart');
  };

  return (
    <View style={styles.container}>
      <Image
        source={AppAssets.routeLogoBlue}
        resizeMode="contain"
        style={styles.logo}
        accessibilityLabel="Route logo"
      />

      <View style={styles.row}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={AppIconSizes.lg}
            color={AppColors.primary}
          />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder={placeholder}
            placeholderTextColor={AppColors.primaryMuted}
            selectionColor={AppColors.primary}
            style={styles.searchInput}
            returnKeyType="search"
            testID="header.input.search"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={AppTouchTargets.hitSlopIcon24}
              onPress={() => onSearchChange('')}
            >
              <Ionicons
                name="close-circle"
                size={AppIconSizes.sm}
                color={AppColors.iconMuted}
              />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          hitSlop={AppTouchTargets.hitSlopIcon24}
          onPress={handleCartPress}
          style={styles.cartButton}
          testID="header.button.cart"
        >
          <Ionicons
            name="cart-outline"
            size={AppIconSizes.lg}
            color={AppColors.primary}
          />
          {cartCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {cartCount > 99 ? '99+' : cartCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.md,
  },
  logo: {
    width: 66,
    height: 22,
    marginBottom: AppSpacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.sm,
  },
  searchBox: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: AppColors.primary,
    borderRadius: AppRadii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: AppSpacing.lg,
    paddingEnd: AppSpacing.sm,
    gap: AppSpacing.sm,
    backgroundColor: AppColors.searchSurface,
  },
  searchInput: {
    flex: 1,
    ...AppTypography.searchInput,
    color: AppColors.textPrimary,
    paddingVertical: AppSpacing.xs,
    textAlign: 'auto',
  },
  cartButton: {
    minWidth: AppTouchTargets.minSize,
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    end: 4,
    minWidth: 18,
    height: 18,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    ...AppTypography.oldPrice,
    color: AppColors.textInverse,
    fontSize: 10,
    lineHeight: 12,
  },
});
