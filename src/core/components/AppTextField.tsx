import Ionicons from 'react-native-vector-icons/Ionicons';
import React, { ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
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

type FieldVariant = 'inverse' | 'outlined';

interface AppTextFieldProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  error?: string | null;
  variant?: FieldVariant;
  isPassword?: boolean;
  containerTestID?: string;
  togglePasswordTestID?: string;
}

export type AppTextFieldRef = ComponentRef<typeof TextInput>;

export const AppTextField = forwardRef<AppTextFieldRef, AppTextFieldProps>(
  function AppTextField(
    {
      label,
      error,
      variant = 'inverse',
      isPassword = false,
      containerTestID,
      togglePasswordTestID,
      style,
      ...inputProps
    },
    ref,
  ) {
    const [isPasswordHidden, setIsPasswordHidden] = useState(isPassword);
    const hasError = Boolean(error);
    const isInverse = variant === 'inverse';

    return (
      <View style={styles.container} testID={containerTestID}>
        <Text
          style={[
            styles.label,
            isInverse ? styles.labelInverse : styles.labelOutlined,
          ]}
        >
          {label}
        </Text>

        <View
          style={[
            styles.inputWrapper,
            isInverse ? styles.wrapperInverse : styles.wrapperOutlined,
            hasError && (isInverse ? styles.wrapperErrorInverse : styles.wrapperErrorOutlined),
          ]}
        >
          <TextInput
            ref={ref}
            placeholderTextColor={AppColors.placeholder}
            secureTextEntry={isPassword && isPasswordHidden}
            selectionColor={AppColors.primary}
            style={[styles.input, style]}
            {...inputProps}
          />

          {isPassword ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isPasswordHidden ? 'Show password' : 'Hide password'}
              hitSlop={AppTouchTargets.hitSlopIcon24}
              onPress={() => setIsPasswordHidden((previous) => !previous)}
              style={styles.iconButton}
              testID={togglePasswordTestID}
            >
              <Ionicons
                name={isPasswordHidden ? 'eye-off-outline' : 'eye-outline'}
                size={AppIconSizes.lg}
                color={AppColors.iconMuted}
              />
            </Pressable>
          ) : null}
        </View>

        {hasError ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.errorText,
              isInverse ? styles.errorInverse : styles.errorOutlined,
            ]}
          >
            {error}
          </Text>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    marginBottom: AppSpacing.md,
  },
  label: {
    ...AppTypography.label,
    marginBottom: AppSpacing.xs,
    textAlign: 'auto',
  },
  labelInverse: {
    color: AppColors.textInverse,
  },
  labelOutlined: {
    color: AppColors.textPrimary,
  },
  inputWrapper: {
    minHeight: AppTouchTargets.inputHeight,
    borderRadius: AppRadii.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: AppSpacing.md,
    paddingEnd: AppSpacing.xs,
    backgroundColor: AppColors.surface,
  },
  wrapperInverse: {
    borderWidth: 1.5,
    borderColor: AppColors.transparent,
  },
  wrapperOutlined: {
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
  },
  wrapperErrorInverse: {
    borderColor: AppColors.errorOnPrimary,
  },
  wrapperErrorOutlined: {
    borderColor: AppColors.error,
  },
  input: {
    flex: 1,
    ...AppTypography.input,
    color: AppColors.textPrimary,
    paddingVertical: AppSpacing.sm,
    paddingEnd: AppSpacing.xs,
    textAlign: 'auto',
  },
  iconButton: {
    minWidth: AppTouchTargets.minSize,
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...AppTypography.caption,
    marginTop: AppSpacing.xxs,
    paddingStart: AppSpacing.xxs,
    textAlign: 'auto',
  },
  errorInverse: {
    color: AppColors.errorOnPrimary,
  },
  errorOutlined: {
    color: AppColors.error,
  },
});
