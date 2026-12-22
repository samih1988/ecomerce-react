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

interface QuantityStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  isLoading?: boolean;
  size?: 'md' | 'sm';
}

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  isLoading = false,
  size = 'md',
}: QuantityStepperProps) {
  const isSmall = size === 'sm';

  return (
    <View style={[styles.container, isSmall && styles.containerSmall]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        hitSlop={AppTouchTargets.hitSlopStandard}
        disabled={isLoading || quantity <= 1}
        onPress={onDecrement}
        style={[styles.button, quantity <= 1 && styles.buttonDisabled]}
      >
        <Ionicons
          name="remove-circle-outline"
          size={isSmall ? AppIconSizes.sm : AppIconSizes.md}
          color={AppColors.textInverse}
        />
      </Pressable>

      <View style={styles.countBox}>
        {isLoading ? (
          <ActivityIndicator size="small" color={AppColors.textInverse} />
        ) : (
          <Text style={[styles.countText, isSmall && styles.countTextSmall]}>
            {quantity}
          </Text>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        hitSlop={AppTouchTargets.hitSlopStandard}
        disabled={isLoading}
        onPress={onIncrement}
        style={styles.button}
      >
        <Ionicons
          name="add-circle-outline"
          size={isSmall ? AppIconSizes.sm : AppIconSizes.md}
          color={AppColors.textInverse}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.primary,
    borderRadius: AppRadii.pill,
    height: 42,
    minWidth: 122,
    paddingHorizontal: AppSpacing.xs,
  },
  containerSmall: {
    height: 36,
    minWidth: 106,
  },
  button: {
    padding: AppSpacing.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  countBox: {
    minWidth: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    ...AppTypography.label,
    color: AppColors.textInverse,
  },
  countTextSmall: {
    ...AppTypography.bodyLarge,
    color: AppColors.textInverse,
  },
});
