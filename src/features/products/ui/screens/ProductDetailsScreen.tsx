import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppButton } from '../../../../core/components/AppButton';
import { useToast } from '../../../../core/components/AppToast';
import { QuantityStepper } from '../../../../core/components/QuantityStepper';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { StackAppBar } from '../../../../core/components/StackAppBar';
import { StickyCheckoutBar } from '../../../../core/components/StickyCheckoutBar';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { addToCart } from '../../../cart/state/cartSlice';
import { toggleWishlistItem } from '../../../wishlist/state/wishlistSlice';
import {
  clearSelectedProduct,
  fetchProductDetails,
} from '../../state/productsSlice';

const SIZES = ['38', '39', '40', '41', '42'] as const;
const SWATCHES = [
  AppColors.swatchBlack,
  AppColors.swatchRed,
  AppColors.swatchBlue,
  AppColors.swatchGreen,
  AppColors.swatchCoral,
] as const;

export function ProductDetailsScreen() {
  const route = useRoute<RouteProp<AppStackParamList, 'ProductDetails'>>();
  const { id } = route.params;
  const dispatch = useAppDispatch();
  const { showError, showSuccess } = useToast();
  const { contentMaxWidth, horizontalPadding } = useResponsive();

  const { selectedProduct, isLoadingDetails, detailsError } = useAppSelector(
    (state) => state.products,
  );
  const isLiked = useAppSelector((state) =>
    id ? state.wishlist.wishlistIds.includes(id) : false,
  );
  const isAdding = useAppSelector(
    (state) => Boolean(id) && state.cart.mutatingProductId === id,
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('40');
  const [selectedColor, setSelectedColor] = useState<string>(SWATCHES[1]);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const galleryWidth = Math.max(contentMaxWidth - horizontalPadding * 2, 280);

  useEffect(() => {
    if (id) {
      void dispatch(fetchProductDetails(id));
    }
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  const galleryImages = useMemo(() => {
    if (!selectedProduct) {
      return [];
    }
    const list =
      selectedProduct.images && selectedProduct.images.length > 0
        ? selectedProduct.images
        : [selectedProduct.imageCover];
    return list.filter(Boolean);
  }, [selectedProduct]);

  const unitPrice =
    selectedProduct?.priceAfterDiscount ?? selectedProduct?.price ?? 0;
  const totalPrice = unitPrice * quantity;

  const handleGalleryScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const width = event.nativeEvent.layoutMeasurement.width;
    if (width > 0) {
      setActiveImageIndex(Math.round(offsetX / width));
    }
  };

  const handleToggleWishlist = async () => {
    if (!selectedProduct) {
      return;
    }
    const action = await dispatch(
      toggleWishlistItem({
        productId: selectedProduct._id,
        isCurrentlyLiked: isLiked,
      }),
    );
    if (toggleWishlistItem.fulfilled.match(action)) {
      showSuccess(
        action.payload.added ? 'Added to wishlist.' : 'Removed from wishlist.',
      );
    } else {
      showError(action.payload ?? 'Could not update wishlist.');
    }
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) {
      return;
    }
    const action = await dispatch(
      addToCart({ productId: selectedProduct._id, quantity }),
    );
    if (addToCart.fulfilled.match(action)) {
      showSuccess('Added to cart.');
    } else {
      showError(action.payload ?? 'Could not add product to cart.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StackAppBar title="Product Details" />

      {isLoadingDetails && !selectedProduct ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={AppColors.primary} />
          <Text style={styles.stateText}>Loading product...</Text>
        </View>
      ) : detailsError && !selectedProduct ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{detailsError}</Text>
          {id ? (
            <AppButton
              label="Retry"
              onPress={() => void dispatch(fetchProductDetails(id))}
              style={styles.retryButton}
            />
          ) : null}
        </View>
      ) : selectedProduct ? (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <ResponsiveContainer>
              <View style={styles.galleryCard}>
                <ScrollView
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onMomentumScrollEnd={handleGalleryScroll}
                >
                  {galleryImages.map((uri, index) => (
                    <Image
                      key={`img-${index}`}
                      source={{ uri }}
                      resizeMode="contain"
                      style={[styles.galleryImage, { width: galleryWidth }]}
                      accessibilityLabel={selectedProduct.title}
                    />
                  ))}
                </ScrollView>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Toggle wishlist"
                  hitSlop={AppTouchTargets.hitSlopStandard}
                  onPress={handleToggleWishlist}
                  style={styles.heartButton}
                  testID="productDetails.button.wishlist"
                >
                  <Ionicons
                    name={isLiked ? 'heart' : 'heart-outline'}
                    size={AppIconSizes.md}
                    color={AppColors.primary}
                  />
                </Pressable>

                {galleryImages.length > 1 ? (
                  <View style={styles.dotsRow}>
                    {galleryImages.map((_, index) => (
                      <View
                        key={`dot-${index}`}
                        style={[
                          styles.dot,
                          index === activeImageIndex && styles.dotActive,
                        ]}
                      />
                    ))}
                  </View>
                ) : null}
              </View>

              <View style={styles.titleRow}>
                <Text style={styles.productTitle} numberOfLines={2}>
                  {selectedProduct.title}
                </Text>
                <Text style={styles.productPrice}>
                  EGP {unitPrice.toLocaleString()}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaLeft}>
                  <View style={styles.soldPill}>
                    <Text style={styles.soldText}>
                      {(selectedProduct.sold ?? 0).toLocaleString()} Sold
                    </Text>
                  </View>

                  <View style={styles.ratingRow}>
                    <Ionicons
                      name="star"
                      size={16}
                      color={AppColors.ratingStar}
                    />
                    <Text style={styles.ratingText}>
                      {(selectedProduct.ratingsAverage ?? 4.8).toFixed(1)} (
                      {(selectedProduct.ratingsQuantity ?? 0).toLocaleString()})
                    </Text>
                  </View>
                </View>

                <QuantityStepper
                  quantity={quantity}
                  onIncrement={() => setQuantity((q) => q + 1)}
                  onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                />
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Description</Text>
                <Text
                  style={styles.descriptionText}
                  numberOfLines={isDescriptionExpanded ? undefined : 3}
                >
                  {selectedProduct.description ??
                    'No description available for this product.'}
                </Text>
                {(selectedProduct.description?.length ?? 0) > 100 ? (
                  <Pressable
                    onPress={() =>
                      setIsDescriptionExpanded((expanded) => !expanded)
                    }
                  >
                    <Text style={styles.readMoreText}>
                      {isDescriptionExpanded ? 'Read Less' : 'Read More'}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Size</Text>
                <View style={styles.chipsRow}>
                  {SIZES.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <Pressable
                        key={size}
                        accessibilityRole="button"
                        onPress={() => setSelectedSize(size)}
                        style={[styles.sizeChip, active && styles.sizeChipActive]}
                      >
                        <Text
                          style={[
                            styles.sizeText,
                            active && styles.sizeTextActive,
                          ]}
                        >
                          {size}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Color</Text>
                <View style={styles.chipsRow}>
                  {SWATCHES.map((swatch) => {
                    const active = swatch === selectedColor;
                    return (
                      <Pressable
                        key={swatch}
                        accessibilityRole="button"
                        onPress={() => setSelectedColor(swatch)}
                        style={[styles.colorSwatch, { backgroundColor: swatch }]}
                      >
                        {active ? (
                          <Ionicons
                            name="checkmark"
                            size={AppIconSizes.sm}
                            color={AppColors.textInverse}
                          />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </ResponsiveContainer>
          </ScrollView>

          <ResponsiveContainer withPadding={false}>
            <StickyCheckoutBar
              totalPrice={totalPrice}
              ctaLabel="Add to cart"
              leadingIcon="cart-outline"
              onPress={handleAddToCart}
              isLoading={isAdding}
              testID="productDetails.button.addToCart"
            />
          </ResponsiveContainer>
        </>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollContent: {
    paddingBottom: AppSpacing.xl,
  },
  galleryCard: {
    height: 300,
    borderRadius: AppRadii.md,
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.surface,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: AppSpacing.lg,
  },
  galleryImage: {
    height: 300,
  },
  heartButton: {
    position: 'absolute',
    top: AppSpacing.md,
    end: AppSpacing.md,
    width: 36,
    height: 36,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.button,
  },
  dotsRow: {
    position: 'absolute',
    bottom: AppSpacing.sm,
    start: 0,
    end: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: AppRadii.pill,
    borderWidth: 1,
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surface,
  },
  dotActive: {
    width: 28,
    backgroundColor: AppColors.primary,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: AppSpacing.md,
    marginBottom: AppSpacing.md,
  },
  productTitle: {
    flex: 1,
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
  },
  productPrice: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: AppSpacing.sm,
    marginBottom: AppSpacing.lg,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.md,
  },
  soldPill: {
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    borderRadius: AppRadii.pill,
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.xs,
  },
  soldText: {
    ...AppTypography.body,
    color: AppColors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  ratingText: {
    ...AppTypography.body,
    color: AppColors.textPrimary,
  },
  section: {
    marginBottom: AppSpacing.lg,
  },
  sectionTitle: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
    marginBottom: AppSpacing.xs,
  },
  descriptionText: {
    ...AppTypography.body,
    color: AppColors.textSecondary,
  },
  readMoreText: {
    ...AppTypography.caption,
    color: AppColors.textPrimary,
    marginTop: AppSpacing.xxs,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.sm,
    flexWrap: 'wrap',
  },
  sizeChip: {
    width: 38,
    height: 38,
    borderRadius: AppRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeChipActive: {
    backgroundColor: AppColors.primary,
  },
  sizeText: {
    ...AppTypography.body,
    color: AppColors.textPrimary,
  },
  sizeTextActive: {
    color: AppColors.textInverse,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: AppRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSpacing.sm,
  },
  stateText: {
    ...AppTypography.body,
    color: AppColors.textSecondary,
  },
  errorText: {
    ...AppTypography.body,
    color: AppColors.error,
    textAlign: 'center',
  },
  retryButton: {
    minWidth: 140,
  },
});
