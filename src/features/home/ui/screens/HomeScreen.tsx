import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../../core/components/AppButton';
import { useToast } from '../../../../core/components/AppToast';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { RouteSearchHeader } from '../../../../core/components/RouteSearchHeader';
import { AppAssets } from '../../../../core/constants/appAssets';
import {
  AppColors,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { addToCart } from '../../../cart/state/cartSlice';
import { toggleWishlistItem } from '../../../wishlist/state/wishlistSlice';
import { CategoryDto, ProductDto } from '../../data/dto/homeDto';
import { fetchHomeData } from '../../state/homeSlice';
import { FootwearPromoBanner } from '../components/FootwearPromoBanner';
import { ProductCard } from '../components/ProductCard';

const BANNERS = [AppAssets.banner1, AppAssets.banner2, AppAssets.banner3];
const BANNER_AUTO_ADVANCE_MS = 4500;

function chunkPairs<T>(items: T[]): T[][] {
  const pairs: T[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push(items.slice(i, i + 2));
  }
  return pairs;
}

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const dispatch = useAppDispatch();
  const { showError, showSuccess } = useToast();
  const {
    contentMaxWidth,
    horizontalPadding,
    isDesktop,
    isTablet,
    isSmallPhone,
  } = useResponsive();
  const { categories, products, isLoading, isRefreshing, error } = useAppSelector(
    (state) => state.home,
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const bannerScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const bannerWidth = Math.max(contentMaxWidth - horizontalPadding * 2, 280);
  const bannerHeight = isDesktop
    ? 300
    : isTablet
      ? 240
      : Math.round(bannerWidth * 0.5);
  const categoryCircleSize = isSmallPhone ? 84 : 100;
  const cardWidth = isDesktop ? 190 : isTablet ? 174 : 158;

  useEffect(() => {
    void dispatch(fetchHomeData());
  }, [dispatch]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBannerIndex((current) => {
        const next = (current + 1) % BANNERS.length;
        bannerScrollRef.current?.scrollTo({
          x: next * bannerWidth,
          animated: true,
        });
        return next;
      });
    }, BANNER_AUTO_ADVANCE_MS);

    return () => clearInterval(interval);
  }, [bannerWidth]);

  const onRefresh = useCallback(() => {
    void dispatch(fetchHomeData({ refresh: true }));
  }, [dispatch]);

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

  const categoryColumns = useMemo(() => chunkPairs(categories), [categories]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return products;
    }
    return products.filter((item) => item.title.toLowerCase().includes(query));
  }, [products, searchQuery]);

  const homeApplianceProducts = useMemo(() => {
    const matched = products.filter((item) => {
      const cat = item.category?.name?.toLowerCase() ?? '';
      return cat.includes('electronic') || cat.includes('home') || cat.includes('appliance');
    });
    return matched.length > 0 ? matched : products.slice(0, 8);
  }, [products]);

  const newArrivalProducts = useMemo(() => {
    return products.length > 4 ? products.slice(4, 12) : products;
  }, [products]);

  const smartWatchProducts = useMemo(() => {
    const matched = products.filter((item) => {
      const title = item.title.toLowerCase();
      return title.includes('watch') || title.includes('smart');
    });
    if (matched.length > 0) {
      return matched;
    }
    const fallback = products.slice(8, 16);
    return fallback.length > 0 ? fallback : products;
  }, [products]);

  const handleBannerScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const width = event.nativeEvent.layoutMeasurement.width;
    if (width > 0) {
      setActiveBannerIndex(Math.round(offsetX / width));
    }
  };

  const renderCategoryCircle = (item: CategoryDto) => (
    <Pressable
      key={item._id}
      onPress={() =>
        navigation.navigate('Products', {
          categoryId: item._id,
          title: item.name,
        })
      }
      style={[styles.categoryItem, { width: categoryCircleSize }]}
      accessibilityRole="button"
    >
      <View
        style={[
          styles.categoryImageWrap,
          { width: categoryCircleSize, height: categoryCircleSize },
        ]}
      >
        <Image
          source={{ uri: item.image }}
          resizeMode="cover"
          style={styles.categoryImage}
          accessibilityLabel={item.name}
        />
      </View>
      <Text style={styles.categoryLabel} numberOfLines={2}>
        {item.name}
      </Text>
    </Pressable>
  );

  const renderProductSection = (
    title: string,
    data: ProductDto[],
    keyPrefix: string,
    variant: 'compact' | 'detailed',
  ) => (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item) => `${keyPrefix}-${item._id}`}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            width={cardWidth}
            variant={variant}
            onAddPress={handleAddToCart}
            onWishlistPress={handleToggleWishlist}
          />
        )}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={AppColors.primary}
            colors={[AppColors.primary]}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <ResponsiveContainer>
          <RouteSearchHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <View style={styles.bannerSection}>
            <ScrollView
              ref={bannerScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleBannerScroll}
            >
              {BANNERS.map((banner, index) => (
                <Pressable
                  key={`banner-${index}`}
                  onPress={() => navigation.navigate('Products')}
                  accessibilityRole="button"
                >
                  <Image
                    source={banner}
                    resizeMode="cover"
                    style={[
                      styles.bannerImage,
                      { width: bannerWidth, height: bannerHeight },
                    ]}
                    accessibilityLabel={`Promo banner ${index + 1}`}
                  />
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.dotsRow}>
              {BANNERS.map((_, index) => (
                <View
                  key={`dot-${index}`}
                  style={[
                    styles.dot,
                    index === activeBannerIndex && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>

          {isLoading && categories.length === 0 ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={AppColors.primary} />
              <Text style={styles.stateText}>Loading storefront...</Text>
            </View>
          ) : error && categories.length === 0 ? (
            <View style={styles.stateBox}>
              <Text style={styles.errorText}>{error}</Text>
              <AppButton
                label="Retry"
                onPress={() => void dispatch(fetchHomeData())}
                style={styles.retryButton}
              />
            </View>
          ) : searchQuery.trim().length > 0 ? (
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Search Results</Text>
                <Text style={styles.viewAll}>
                  {filteredProducts.length} items
                </Text>
              </View>
              {filteredProducts.length === 0 ? (
                <View style={styles.stateBox}>
                  <Text style={styles.stateText}>No matching products found.</Text>
                </View>
              ) : (
                <FlatList
                  data={filteredProducts}
                  keyExtractor={(item) => `search-${item._id}`}
                  renderItem={({ item }) => (
                    <ProductCard
                      product={item}
                      width={cardWidth}
                      variant="detailed"
                      onAddPress={handleAddToCart}
                      onWishlistPress={handleToggleWishlist}
                    />
                  )}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                />
              )}
            </View>
          ) : (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Categories</Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={AppTouchTargets.hitSlopStandard}
                  onPress={() =>
                    navigation.navigate('MainTabs', { screen: 'CategoriesTab' })
                  }
                >
                  <Text style={styles.viewAll}>view all</Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryColumnsContainer}
              >
                {categoryColumns.map((pair, columnIndex) => (
                  <View key={`col-${columnIndex}`} style={styles.categoryColumn}>
                    {pair.map(renderCategoryCircle)}
                  </View>
                ))}
              </ScrollView>

              {renderProductSection('Home Appliance', homeApplianceProducts, 'appliance', 'compact')}

              <FootwearPromoBanner
                onPress={() => navigation.navigate('Products')}
              />

              {renderProductSection('New Arrival', newArrivalProducts, 'arrival', 'compact')}

              {renderProductSection('Smart Watch', smartWatchProducts, 'watch', 'detailed')}
            </>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollContent: {
    paddingBottom: AppSpacing.xxl,
  },
  bannerSection: {
    borderRadius: AppRadii.md,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: AppSpacing.xl,
  },
  bannerImage: {
    borderRadius: AppRadii.md,
  },
  dotsRow: {
    position: 'absolute',
    bottom: AppSpacing.xs,
    start: 0,
    end: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: AppSpacing.xs,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surface,
  },
  dotActive: {
    backgroundColor: AppColors.primary,
  },
  sectionBlock: {
    marginTop: AppSpacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: AppSpacing.md,
  },
  sectionTitle: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
  },
  viewAll: {
    ...AppTypography.viewAll,
    color: AppColors.textPrimary,
  },
  horizontalList: {
    gap: AppSpacing.md,
    paddingBottom: AppSpacing.sm,
  },
  categoryColumnsContainer: {
    gap: AppSpacing.md,
    paddingBottom: AppSpacing.lg,
  },
  categoryColumn: {
    gap: AppSpacing.md,
  },
  categoryItem: {
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  categoryImageWrap: {
    borderRadius: AppRadii.pill,
    overflow: 'hidden',
    backgroundColor: AppColors.sidebarRail,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryLabel: {
    ...AppTypography.cardTitle,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: AppSpacing.xxl,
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
