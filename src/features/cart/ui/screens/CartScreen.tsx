import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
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
import { QuantityStepper } from '../../../../core/components/QuantityStepper';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { StackAppBar } from '../../../../core/components/StackAppBar';
import { StickyCheckoutBar } from '../../../../core/components/StickyCheckoutBar';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { AppStackParamList } from '../../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { CartProductEntryDto } from '../../data/cartApi';
import {
  fetchCart,
  removeFromCart,
  updateCartQuantity,
} from '../../state/cartSlice';

export function CartScreen() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const dispatch = useAppDispatch();
  const { showError, showInfo, showSuccess } = useToast();
  const { items, totalCartPrice, isLoading, mutatingProductId, error } =
    useAppSelector((state) => state.cart);

  useEffect(() => {
    void dispatch(fetchCart());
  }, [dispatch]);

  const handleUpdateQty = async (productId: string, nextCount: number) => {
    const action = await dispatch(
      updateCartQuantity({ productId, count: nextCount }),
    );
    if (updateCartQuantity.rejected.match(action)) {
      showError(action.payload ?? 'Could not update item quantity.');
    }
  };

  const handleRemove = async (productId: string) => {
    const action = await dispatch(removeFromCart(productId));
    if (removeFromCart.fulfilled.match(action)) {
      showSuccess('Item removed from cart.');
    } else {
      showError(action.payload ?? 'Could not remove item.');
    }
  };

  const renderCartItem = ({ item }: { item: CartProductEntryDto }) => {
    const product = item.product;
    const isMutating = mutatingProductId === product._id;

    const openDetails = () =>
      navigation.navigate('ProductDetails', { id: product._id });

    return (
      <View style={styles.card} testID={`cart.item.${product._id}`}>
        <Pressable
          onPress={openDetails}
          accessibilityRole="button"
          style={styles.thumbWrap}
        >
          <Image
            source={{ uri: product.imageCover }}
            resizeMode="cover"
            style={styles.thumb}
            accessibilityLabel={product.title}
          />
        </Pressable>

        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Pressable
              onPress={openDetails}
              accessibilityRole="button"
              style={styles.titlePressable}
            >
              <Text style={styles.cardTitle} numberOfLines={1}>
                {product.title}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Remove item"
              hitSlop={AppTouchTargets.hitSlopIcon24}
              disabled={isMutating}
              onPress={() => void handleRemove(product._id)}
              testID={`cart.item.delete.${product._id}`}
            >
              <Ionicons
                name="trash-outline"
                size={AppIconSizes.md}
                color={AppColors.textPrimary}
              />
            </Pressable>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.colorDot} />
            <Text style={styles.metaText} numberOfLines={1}>
              {product.category?.name ?? 'Standard'} | Qty: {item.count}
            </Text>
          </View>

          <View style={styles.cardBottomRow}>
            <Text style={styles.itemPrice}>
              EGP {(item.price * item.count).toLocaleString()}
            </Text>

            <QuantityStepper
              size="sm"
              quantity={item.count}
              isLoading={isMutating}
              onIncrement={() => void handleUpdateQty(product._id, item.count + 1)}
              onDecrement={() =>
                void handleUpdateQty(product._id, Math.max(1, item.count - 1))
              }
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StackAppBar title="Cart" showCart={false} />

      <ResponsiveContainer style={styles.flex}>
        {isLoading && items.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={styles.stateText}>Loading your cart...</Text>
          </View>
        ) : error && items.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{error}</Text>
            <AppButton
              label="Retry"
              onPress={() => void dispatch(fetchCart())}
              style={styles.actionButton}
            />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons
              name="cart-outline"
              size={64}
              color={AppColors.borderSubtle}
            />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.stateText}>
              Browse our products and add items to your cart.
            </Text>
            <AppButton
              label="Start Shopping"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'HomeTab' })
              }
              style={styles.actionButton}
            />
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item._id}
            renderItem={renderCartItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ResponsiveContainer>

      {items.length > 0 ? (
        <ResponsiveContainer withPadding={false}>
          <StickyCheckoutBar
            totalPrice={totalCartPrice}
            ctaLabel="Check Out"
            trailingIcon="arrow-forward"
            onPress={() => showInfo('Checkout is coming soon.')}
            testID="cart.button.checkout"
          />
        </ResponsiveContainer>
      ) : null}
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
    paddingTop: AppSpacing.sm,
    paddingBottom: AppSpacing.xl,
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
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  titlePressable: {
    flex: 1,
  },
  cardTitle: {
    ...AppTypography.sectionTitle,
    fontSize: 16,
    color: AppColors.textPrimary,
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
    backgroundColor: AppColors.swatchRed,
  },
  metaText: {
    ...AppTypography.cardMeta,
    color: AppColors.textSecondary,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.xs,
  },
  itemPrice: {
    ...AppTypography.sectionTitle,
    fontSize: 16,
    color: AppColors.textPrimary,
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
