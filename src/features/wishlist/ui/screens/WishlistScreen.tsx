import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppButton } from '../../../../core/components/AppButton';
import { useToast } from '../../../../core/components/AppToast';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { RouteSearchHeader } from '../../../../core/components/RouteSearchHeader';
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
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { addToCart } from '../../../cart/state/cartSlice';
import { ProductDto } from '../../../home/data/dto/homeDto';
import { fetchWishlist, toggleWishlistItem } from '../../state/wishlistSlice';

export function WishlistScreen() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const dispatch = useAppDispatch();
  const { showError, showSuccess } = useToast();
  const { items, isLoading, error } = useAppSelector((state) => state.wishlist);
  const cartMutatingId = useAppSelector(
    (state) => state.cart.mutatingProductId,
  );

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    void dispatch(fetchWishlist());
  }, [dispatch]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return items;
    }
    return items.filter((item) => item.title.toLowerCase().includes(query));
  }, [items, searchQuery]);

  const handleRemove = async (product: ProductDto) => {
    const action = await dispatch(
      toggleWishlistItem({ productId: product._id, isCurrentlyLiked: true }),
    );
    if (toggleWishlistItem.fulfilled.match(action)) {
      showSuccess('Removed from wishlist.');
    } else {
      showError(action.payload ?? 'Could not remove item.');
    }
  };

  const handleAddToCart = async (product: ProductDto) => {
    const action = await dispatch(addToCart({ productId: product._id }));
    if (addToCart.fulfilled.match(action)) {
      showSuccess('Added to cart.');
    } else {
      showError(action.payload ?? 'Could not add item to cart.');
    }
  };

  const renderItem = ({ item }: { item: ProductDto }) => {
    const currentPrice = item.priceAfterDiscount ?? item.price;
    const hasDiscount =
      typeof item.priceAfterDiscount === 'number' &&
      item.priceAfterDiscount < item.price;
    const isAdding = cartMutatingId === item._id;

    const openDetails = () =>
      navigation.navigate('ProductDetails', { id: item._id });

    return (
      <View style={styles.card} testID={`wishlist.item.${item._id}`}>
        <Pressable
          onPress={openDetails}
          accessibilityRole="button"
          style={styles.thumbWrap}
        >
          <Image
            source={{ uri: item.imageCover }}
            resizeMode="cover"
            style={styles.thumb}
            accessibilityLabel={item.title}
          />
        </Pressable>

        <View style={styles.cardBody}>
          <View style={styles.topRow}>
            <Pressable
              onPress={openDetails}
              accessibilityRole="button"
              style={styles.titlePressable}
            >
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove from wishlist"
              hitSlop={AppTouchTargets.hitSlopStandard}
              onPress={() => void handleRemove(item)}
              style={styles.heartButton}
              testID={`wishlist.item.remove.${item._id}`}
            >
              <Ionicons
                name="heart"
                size={AppIconSizes.sm}
                color={AppColors.primary}
              />
            </Pressable>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.colorDot} />
            <Text style={styles.metaText} numberOfLines={1}>
              {item.category?.name ?? 'Featured Item'}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.priceRow}>
              <Text style={styles.price}>
                EGP {currentPrice.toLocaleString()}
              </Text>
              {hasDiscount ? (
                <Text style={styles.oldPrice}>
                  EGP {item.price.toLocaleString()}
                </Text>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={isAdding}
              onPress={() => void handleAddToCart(item)}
              style={styles.addPill}
              testID={`wishlist.item.addToCart.${item._id}`}
            >
              {isAdding ? (
                <ActivityIndicator size="small" color={AppColors.textInverse} />
              ) : (
                <Text style={styles.addPillText}>Add to Cart</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ResponsiveContainer style={styles.flex}>
        <RouteSearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {isLoading && items.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.stateText}>Loading wishlist...</Text>
          </View>
        ) : error && items.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{error}</Text>
            <AppButton
              label="Retry"
              onPress={() => void dispatch(fetchWishlist())}
              style={styles.actionButton}
            />
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons
              name="heart-outline"
              size={64}
              color={AppColors.borderSubtle}
            />
            <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
            <Text style={styles.stateText}>
              Save your favorite items here to find them anytime.
            </Text>
            <AppButton
              label="Explore Products"
              onPress={() => navigation.navigate('Products')}
              style={styles.actionButton}
            />
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  flex: {
    flex: 1,
  },
  listContent: {
    gap: AppSpacing.md,
    paddingBottom: AppSpacing.xxl,
  },
  card: {
    height: 118,
    flexDirection: 'row',
    borderRadius: AppRadii.md,
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.surface,
    overflow: 'hidden',
  },
  thumbWrap: {
    width: 118,
    height: '100%',
    borderEndWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.sidebarRail,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    padding: AppSpacing.sm,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  titlePressable: {
    flex: 1,
  },
  title: {
    ...AppTypography.sectionTitle,
    fontSize: 16,
    color: AppColors.textPrimary,
  },
  heartButton: {
    width: 32,
    height: 32,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...AppShadows.button,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.swatchBlack,
  },
  metaText: {
    ...AppTypography.cardMeta,
    color: AppColors.textPrimary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xs,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  price: {
    ...AppTypography.sectionTitle,
    fontSize: 15,
    color: AppColors.textPrimary,
  },
  oldPrice: {
    ...AppTypography.oldPrice,
    color: AppColors.priceStrikethrough,
    textDecorationLine: 'line-through',
  },
  addPill: {
    backgroundColor: AppColors.primary,
    borderRadius: AppRadii.md,
    paddingHorizontal: AppSpacing.sm,
    minHeight: 36,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPillText: {
    ...AppTypography.cardMeta,
    color: AppColors.textInverse,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSpacing.sm,
    paddingHorizontal: AppSpacing.lg,
  },
  emptyTitle: {
    ...AppTypography.titleMedium,
    color: AppColors.textPrimary,
  },
  stateText: {
    ...AppTypography.body,
    color: AppColors.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    ...AppTypography.body,
    color: AppColors.error,
    textAlign: 'center',
  },
  actionButton: {
    minWidth: 180,
    marginTop: AppSpacing.sm,
  },
});
