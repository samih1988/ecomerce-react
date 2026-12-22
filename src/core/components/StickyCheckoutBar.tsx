import Ionicons from 'react-native-vector-icons/Ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme';

interface StickyCheckoutBarProps {
  totalPrice: number;
  ctaLabel: string;
  onPress: () => void;
  isLoading?: boolean;
  leadingIcon?: React.ComponentProps<typeof Ionicons>['name'];
  trailingIcon?: React.ComponentProps<typeof Ionicons>['name'];
  testID?: string;
}

export function StickyCheckoutBar({
  totalPrice,
  ctaLabel,
  onPress,
  isLoading = false,
  leadingIcon,
  trailingIcon,
  testID,
}: StickyCheckoutBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.priceColumn}>
        <Text style={styles.label}>Total price</Text>
        <Text style={styles.price}>EGP {totalPrice.toLocaleString()}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={isLoading}
        onPress={onPress}
        style={({ pressed }) => [
          styles.ctaButton,
          pressed && styles.ctaPressed,
          isLoading && styles.ctaDisabled,
        ]}
        testID={testID}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={AppColors.textInverse} />
        ) : (
          <View style={styles.ctaContent}>
            {leadingIcon ? (
              <Ionicons
                name={leadingIcon}
                size={AppIconSizes.md}
                color={AppColors.textInverse}
              />
            ) : null}
            <Text style={styles.ctaLabel}>{ctaLabel}</Text>
            {trailingIcon ? (
              <Ionicons
                name={trailingIcon}
                size={AppIconSizes.md}
                color={AppColors.textInverse}
              />
            ) : null}
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.md,
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.sm,
    backgroundColor: AppColors.surface,
    borderTopWidth: 1,
    borderTopColor: AppColors.sidebarRail,
  },
  priceColumn: {
    minWidth: 110,
  },
  label: {
    ...AppTypography.bodyLarge,
    color: AppColors.textSecondary,
  },
  price: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
    marginTop: 2,
  },
  ctaButton: {
    flex: 1,
    minHeight: AppTouchTargets.minSize,
    borderRadius: AppRadii.lg,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpacing.lg,
  },
  ctaPressed: {
    opacity: 0.88,
  },
  ctaDisabled: {
    opacity: 0.65,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: AppSpacing.sm,
  },
  ctaLabel: {
    ...AppTypography.label,
    color: AppColors.textInverse,
  },
});
