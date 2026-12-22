import { NavigationProp, useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppStackParamList } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme';

interface StackAppBarProps {
  title: string;
  onSearchPress?: () => void;
  showCart?: boolean;
}

export function StackAppBar({
  title,
  onSearchPress,
  showCart = true,
}: StackAppBarProps) {
  const cartCount = useAppSelector((state) => state.cart.numOfCartItems);
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'HomeTab' });
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={AppTouchTargets.hitSlopIcon24}
        onPress={handleBack}
        style={styles.iconButton}
        testID="appbar.button.back"
      >
        <Ionicons
          name="arrow-back"
          size={AppIconSizes.lg}
          color={AppColors.primary}
        />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search products"
          hitSlop={AppTouchTargets.hitSlopIcon24}
          onPress={onSearchPress ?? (() => navigation.navigate('Products'))}
          style={styles.iconButton}
          testID="appbar.button.search"
        >
          <Ionicons
            name="search-outline"
            size={AppIconSizes.lg}
            color={AppColors.primary}
          />
        </Pressable>

        {showCart ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open cart"
            hitSlop={AppTouchTargets.hitSlopIcon24}
            onPress={() => navigation.navigate('Cart')}
            style={styles.iconButton}
            testID="appbar.button.cart"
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
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: AppSpacing.xs,
    backgroundColor: AppColors.background,
  },
  iconButton: {
    minWidth: AppTouchTargets.minSize,
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  title: {
    flex: 1,
    ...AppTypography.titleMedium,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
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
