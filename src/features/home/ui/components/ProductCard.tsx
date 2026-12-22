import { NavigationProp, useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppSelector } from '../../../../store/hooks';
import { ProductDto } from '../../data/dto/homeDto';

type ProductCardVariant = 'compact' | 'detailed';

interface ProductCardProps {
  product: ProductDto;
  width?: number;
  variant?: ProductCardVariant;
  onAddPress: (product: ProductDto) => void;
  onWishlistPress: (product: ProductDto, isCurrentlyLiked: boolean) => void;
}

export function ProductCard({
  product,
  width = 158,
  variant = 'compact',
  onAddPress,
  onWishlistPress,
}: ProductCardProps) {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const isLiked = useAppSelector((state) =>
    state.wishlist.wishlistIds.includes(product._id),
  );
  const isAdding = useAppSelector(
    (state) => state.cart.mutatingProductId === product._id,
  );

  const currentPrice = product.priceAfterDiscount ?? product.price;
  const hasDiscount =
    typeof product.priceAfterDiscount === 'number' &&
    product.priceAfterDiscount < product.price;
  const isDetailed = variant === 'detailed';

  const handleOpenDetails = () => {
    navigation.navigate('ProductDetails', { id: product._id });
  };

  return (
    <View
      style={[styles.card, { width, height: isDetailed ? 235 : 211 }]}
      testID={`product.card.${product._id}`}
    >
      <View style={styles.imageContainer}>
        <Pressable
          onPress={handleOpenDetails}
          accessibilityRole="button"
          accessibilityLabel={product.title}
          style={styles.imagePressable}
        >
          <Image
            source={{ uri: product.imageCover }}
            resizeMode="cover"
            style={styles.image}
            accessibilityLabel={product.title}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toggle favorite"
          hitSlop={AppTouchTargets.hitSlopStandard}
          onPress={() => onWishlistPress(product, isLiked)}
          style={styles.heartButton}
          testID={`product.card.wishlist.${product._id}`}
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={16}
            color={AppColors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Pressable onPress={handleOpenDetails} accessibilityRole="button">
          <Text
            style={[styles.title, isDetailed && styles.titleDetailed]}
            numberOfLines={isDetailed ? 2 : 1}
          >
            {product.title}
          </Text>
        </Pressable>

        {isDetailed ? (
          <>
            <Pressable
              onPress={handleOpenDetails}
              accessibilityRole="button"
              style={styles.priceRow}
            >
              <Text style={styles.price}>EGP {currentPrice.toLocaleString()}</Text>
              {hasDiscount ? (
                <Text style={styles.oldPrice}>
                  {product.price.toLocaleString()} EGP
                </Text>
              ) : null}
            </Pressable>

            <View style={styles.bottomRow}>
              <View style={styles.ratingRow}>
                <Text style={styles.ratingText}>
                  Review ({(product.ratingsAverage ?? 4.5).toFixed(1)})
                </Text>
                <Ionicons
                  name="star"
                  size={15}
                  color={AppColors.ratingStar}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add to cart"
                hitSlop={AppTouchTargets.hitSlopStandard}
                disabled={isAdding}
                onPress={() => onAddPress(product)}
                style={styles.addButton}
                testID={`product.card.addToCart.${product._id}`}
              >
                {isAdding ? (
                  <ActivityIndicator size="small" color={AppColors.textInverse} />
                ) : (
                  <Ionicons
                    name="add"
                    size={AppIconSizes.sm}
                    color={AppColors.textInverse}
                  />
                )}
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingText}>
                Review ({(product.ratingsAverage ?? 4.8).toFixed(1)})
              </Text>
              <Ionicons
                name="star"
                size={15}
                color={AppColors.ratingStar}
              />
            </View>

            <View style={styles.bottomRow}>
              <Text style={styles.price}>EGP {currentPrice.toLocaleString()}</Text>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add to cart"
                hitSlop={AppTouchTargets.hitSlopStandard}
                disabled={isAdding}
                onPress={() => onAddPress(product)}
                style={styles.addButton}
                testID={`product.card.addToCart.${product._id}`}
              >
                {isAdding ? (
                  <ActivityIndicator size="small" color={AppColors.textInverse} />
                ) : (
                  <Ionicons
                    name="add"
                    size={AppIconSizes.sm}
                    color={AppColors.textInverse}
                  />
                )}
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: AppRadii.md,
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.surface,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 122,
    backgroundColor: AppColors.sidebarRail,
    position: 'relative',
  },
  imagePressable: {
    width: '100%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heartButton: {
    position: 'absolute',
    top: AppSpacing.xs,
    end: AppSpacing.xs,
    width: 28,
    height: 28,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.button,
  },
  body: {
    flex: 1,
    paddingHorizontal: AppSpacing.xs,
    paddingVertical: AppSpacing.xs,
    justifyContent: 'space-between',
  },
  title: {
    ...AppTypography.cardTitle,
    color: AppColors.textPrimary,
  },
  titleDetailed: {
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xs,
    flexWrap: 'wrap',
  },
  price: {
    ...AppTypography.cardMeta,
    color: AppColors.textPrimary,
  },
  oldPrice: {
    ...AppTypography.oldPrice,
    color: AppColors.priceStrikethrough,
    textDecorationLine: 'line-through',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  ratingText: {
    ...AppTypography.cardMeta,
    color: AppColors.textPrimary,
  },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
