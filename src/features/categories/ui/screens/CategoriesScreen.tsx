import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../../core/components/AppButton';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { RouteSearchHeader } from '../../../../core/components/RouteSearchHeader';
import {
  AppColors,
  AppRadii,
  AppSpacing,
  AppTypography,
} from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { SubcategoryDto } from '../../../home/data/dto/homeDto';
import {
  fetchCategories,
  selectCategory,
} from '../../state/categoriesSlice';

export function CategoriesScreen() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const dispatch = useAppDispatch();
  const { isDesktop, isTablet } = useResponsive();
  const {
    categories,
    selectedCategoryId,
    subcategoriesByCategoryId,
    isLoadingCategories,
    isLoadingSubcategories,
    categoriesError,
    subcategoriesError,
  } = useAppSelector((state) => state.categories);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (categories.length === 0) {
      void dispatch(fetchCategories());
    }
  }, [categories.length, dispatch]);

  const selectedCategory = useMemo(
    () => categories.find((item) => item._id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const subcategories = useMemo(() => {
    const items = selectedCategoryId
      ? subcategoriesByCategoryId[selectedCategoryId] ?? []
      : [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return items;
    }
    return items.filter((item) => item.name.toLowerCase().includes(query));
  }, [searchQuery, selectedCategoryId, subcategoriesByCategoryId]);

  const numColumns = isDesktop ? 4 : isTablet ? 4 : 3;

  const handleOpenProducts = (subcategory?: SubcategoryDto) => {
    if (!selectedCategory) {
      return;
    }
    navigation.navigate('Products', {
      categoryId: selectedCategory._id,
      subcategoryId: subcategory?._id,
      title: subcategory?.name ?? selectedCategory.name,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ResponsiveContainer style={styles.flex}>
        <RouteSearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {isLoadingCategories && categories.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.stateText}>Loading categories...</Text>
          </View>
        ) : categoriesError && categories.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{categoriesError}</Text>
            <AppButton
              label="Retry"
              onPress={() => void dispatch(fetchCategories())}
              style={styles.retryButton}
            />
          </View>
        ) : (
          <View style={styles.splitContainer}>
            <View style={styles.sidebarRail}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {categories.map((category) => {
                  const isActive = category._id === selectedCategoryId;
                  return (
                    <Pressable
                      key={category._id}
                      accessibilityRole="button"
                      onPress={() => dispatch(selectCategory(category._id))}
                      style={[
                        styles.railItem,
                        isActive && styles.railItemActive,
                      ]}
                      testID={`categories.rail.${category._id}`}
                    >
                      {isActive ? <View style={styles.activeBar} /> : null}
                      <Text
                        style={[
                          styles.railText,
                          isActive && styles.railTextActive,
                        ]}
                        numberOfLines={2}
                      >
                        {category.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.rightPane}>
              {selectedCategory ? (
                <>
                  <Text style={styles.paneTitle} numberOfLines={1}>
                    {selectedCategory.name}
                  </Text>

                  <ImageBackground
                    source={{ uri: selectedCategory.image }}
                    resizeMode="cover"
                    imageStyle={styles.heroImage}
                    style={styles.heroBanner}
                  >
                    <View style={styles.heroScrim}>
                      <Text style={styles.heroTitle} numberOfLines={2}>
                        {selectedCategory.name}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleOpenProducts()}
                        style={styles.shopNowButton}
                        testID="categories.button.shopNow"
                      >
                        <Text style={styles.shopNowText}>Shop Now</Text>
                      </Pressable>
                    </View>
                  </ImageBackground>

                  {isLoadingSubcategories && subcategories.length === 0 ? (
                    <View style={styles.centerBox}>
                      <ActivityIndicator size="small" color={AppColors.primary} />
                    </View>
                  ) : subcategoriesError && subcategories.length === 0 ? (
                    <View style={styles.centerBox}>
                      <Text style={styles.errorText}>{subcategoriesError}</Text>
                      <AppButton
                        label="Retry"
                        onPress={() => void dispatch(fetchCategories())}
                        style={styles.retryButton}
                      />
                    </View>
                  ) : subcategories.length === 0 ? (
                    <View style={styles.centerBox}>
                      <Text style={styles.stateText}>
                        No subcategories found.
                      </Text>
                      <AppButton
                        label="Shop All"
                        variant="outline"
                        onPress={() => handleOpenProducts()}
                        style={styles.retryButton}
                      />
                    </View>
                  ) : (
                    <FlatList
                      key={`subgrid-${numColumns}`}
                      data={subcategories}
                      keyExtractor={(item) => item._id}
                      numColumns={numColumns}
                      showsVerticalScrollIndicator={false}
                      columnWrapperStyle={styles.gridRow}
                      contentContainerStyle={styles.gridContent}
                      renderItem={({ item }) => (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => handleOpenProducts(item)}
                          style={styles.subTile}
                          testID={`categories.sub.${item._id}`}
                        >
                          <View style={styles.subImageBox}>
                            <Image
                              source={{ uri: selectedCategory.image }}
                              resizeMode="cover"
                              style={styles.subImage}
                              accessibilityLabel={item.name}
                            />
                          </View>
                          <Text style={styles.subLabel} numberOfLines={2}>
                            {item.name}
                          </Text>
                        </Pressable>
                      )}
                    />
                  )}
                </>
              ) : null}
            </View>
          </View>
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
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: AppSpacing.md,
  },
  sidebarRail: {
    width: '34%',
    maxWidth: 180,
    backgroundColor: AppColors.sidebarRail,
    borderTopStartRadius: AppRadii.sm,
    borderTopWidth: 1,
    borderStartWidth: 1,
    borderColor: AppColors.borderSubtle,
    overflow: 'hidden',
  },
  railItem: {
    minHeight: 68,
    justifyContent: 'center',
    paddingStart: AppSpacing.sm,
    paddingEnd: AppSpacing.xs,
    position: 'relative',
  },
  railItemActive: {
    backgroundColor: AppColors.surface,
  },
  activeBar: {
    position: 'absolute',
    start: 4,
    top: 8,
    bottom: 8,
    width: 6,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.primary,
  },
  railText: {
    ...AppTypography.cardTitle,
    color: AppColors.textPrimary,
    paddingStart: AppSpacing.xs,
  },
  railTextActive: {
    ...AppTypography.cardTitle,
    color: AppColors.primary,
  },
  rightPane: {
    flex: 1,
  },
  paneTitle: {
    ...AppTypography.bodyLarge,
    color: AppColors.textPrimary,
    marginBottom: AppSpacing.sm,
  },
  heroBanner: {
    height: 104,
    borderRadius: AppRadii.sm,
    overflow: 'hidden',
    marginBottom: AppSpacing.md,
  },
  heroImage: {
    borderRadius: AppRadii.sm,
  },
  heroScrim: {
    flex: 1,
    backgroundColor: AppColors.overlayDark,
    padding: AppSpacing.sm,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroTitle: {
    ...AppTypography.bodyLarge,
    color: AppColors.textInverse,
  },
  shopNowButton: {
    backgroundColor: AppColors.primary,
    borderRadius: AppRadii.sm,
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.xxs + 2,
  },
  shopNowText: {
    ...AppTypography.cardMeta,
    color: AppColors.textInverse,
  },
  gridContent: {
    paddingBottom: AppSpacing.xxl,
    gap: AppSpacing.sm,
  },
  gridRow: {
    gap: AppSpacing.sm,
  },
  subTile: {
    flex: 1,
    maxWidth: '33%',
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  subImageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: AppRadii.xs,
    overflow: 'hidden',
    backgroundColor: AppColors.sidebarRail,
  },
  subImage: {
    width: '100%',
    height: '100%',
  },
  subLabel: {
    ...AppTypography.cardMeta,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
  centerBox: {
    flex: 1,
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
