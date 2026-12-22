import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import {
  AppColors,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../theme';

type ButtonVariant = 'primary' | 'inverse' | 'outline';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  isLoading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  style,
  testID,
}: AppButtonProps) {
  const isDisabled = disabled || isLoading;
  const indicatorColor = variant === 'inverse' ? AppColors.primary : AppColors.textInverse;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'inverse' && styles.inverse,
        variant === 'outline' && styles.outline,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={indicatorColor} />
      ) : (
        <Text
          style={[
            styles.label,
            variant === 'primary' && styles.labelPrimary,
            variant === 'inverse' && styles.labelInverse,
            variant === 'outline' && styles.labelOutline,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: AppTouchTargets.buttonHeight,
    borderRadius: AppRadii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppSpacing.lg,
    ...AppShadows.button,
  },
  primary: {
    backgroundColor: AppColors.primary,
  },
  inverse: {
    backgroundColor: AppColors.surface,
  },
  outline: {
    backgroundColor: AppColors.transparent,
    borderWidth: 1,
    borderColor: AppColors.primary,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.65,
  },
  label: {
    ...AppTypography.button,
  },
  labelPrimary: {
    color: AppColors.textInverse,
  },
  labelInverse: {
    color: AppColors.primary,
  },
  labelOutline: {
    color: AppColors.primary,
  },
});
