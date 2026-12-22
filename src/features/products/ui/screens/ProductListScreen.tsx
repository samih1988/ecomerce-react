import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../../core/components/AppButton';
import { useToast } from '../../../../core/components/AppToast';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { RouteSearchHeader } from '../../../../core/components/RouteSearchHeader';
import { StackAppBar } from '../../../../core/components/StackAppBar';
import { AppColors, AppSpacing, AppTypography } from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { addToCart } from '../../../cart/state/cartSlice';
import { ProductDto } from '../../../home/data/dto/homeDto';
import { ProductCard } from '../../../home/ui/components/ProductCard';
import { toggleWishlistItem } from '../../../wishlist/state/wishlistSlice';
import { fetchProductsList } from '../../state/productsSlice';

export function ProductListScreen() {
  const route = useRoute<RouteProp<AppStackParamList, 'Products'>>();
  const params = route.params ?? {};
  const dispatch = useAppDispatch();
  const { showError, showSuccess } = useToast();
  const { contentMaxWidth, horizontalPadding, isDesktop, isTablet } =
    useResponsive();
  const { items, isLoadingList, listError } = useAppSelector(
    (state) => state.products,
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const numColumns = isDesktop ? 4 : isTablet ? 3 : 2;
  const gridGap = AppSpacing.md;
  const availableWidth = contentMaxWidth - horizontalPadding * 2;
  const cardWidth = Math.floor(
    (availableWidth - gridGap * (numColumns - 1)) / numColumns,
  );

  const loadProducts = useCallback(async () => {
    await dispatch(
      fetchProductsList({
        categoryId: params.categoryId,
        subcategoryId: params.subcategoryId,
      }),
    );
  }, [dispatch, params.categoryId, params.subcategoryId]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadProducts();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadProducts]);

  const handleAddToCart = useCallback(
    async (product: ProductDto) => {
      const action = await dispatch(addToCart({ productId: product._id }));
      if (addToCart.fulfilled.match(action)) {
        showSuccess('Product added to cart.');
      } else {
        showError(action.payload ?? 'Could not add product to cart.');
      }
    },
    [dispatch, showError, showSuccess],
  );

  const handleToggleWishlist = useCallback(
    async (product: ProductDto, isCurrentlyLiked: boolean) => {
      const action = await dispatch(
        toggleWishlistItem({ productId: product._id, isCurrentlyLiked }),
      );
      if (toggleWishlistItem.fulfilled.match(action)) {
        showSuccess(
          action.payload.added
            ? 'Added to wishlist.'
            : 'Removed from wishlist.',
        );
      } else {
        showError(action.payload ?? 'Could not update wishlist.');
      }
    },
    [dispatch, showError, showSuccess],
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return items;
    }
    return items.filter((item) => item.title.toLowerCase().includes(query));
  }, [items, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StackAppBar title={params.title ?? 'Products'} />
      <ResponsiveContainer style={styles.flex}>
        <RouteSearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {isLoadingList && items.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.stateText}>Loading products...</Text>
          </View>
        ) : listError && items.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{listError}</Text>
            <AppButton
              label="Retry"
              onPress={() => void loadProducts()}
              style={styles.retryButton}
            />
          </View>
        ) : filteredItems.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.stateText}>No products found.</Text>
            {searchQuery.trim().length > 0 ? (
              <AppButton
                label="Clear Search"
                variant="outline"
                onPress={() => setSearchQuery('')}
                style={styles.retryButton}
              />
            ) : null}
          </View>
        ) : (
          <FlatList
            key={`products-grid-${numColumns}`}
            data={filteredItems}
            keyExtractor={(item) => item._id}
            numColumns={numColumns}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={AppColors.primary}
                colors={[AppColors.primary]}
              />
            }
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                width={cardWidth}
                variant="detailed"
                onAddPress={handleAddToCart}
                onWishlistPress={handleToggleWishlist}
              />
            )}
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
  row: {
    gap: AppSpacing.md,
  },
  listContent: {
    gap: AppSpacing.md,
    paddingBottom: AppSpacing.xxl,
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
    textAlign: 'center',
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
