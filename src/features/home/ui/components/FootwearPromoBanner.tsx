import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppAssets } from '../../../../core/constants/appAssets';
import {
  AppColors,
  AppRadii,
  AppSpacing,
  AppTypography,
} from '../../../../core/theme';

interface FootwearPromoBannerProps {
  onPress: () => void;
}

export function FootwearPromoBanner({ onPress }: FootwearPromoBannerProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.container}
      testID="home.banner.footwear"
    >
      <View style={styles.textColumn}>
        <Text style={styles.brandText}>NIKE · ADIDAS</Text>
        <Text style={styles.categoryText}>FOOTWEAR</Text>
        <Text style={styles.discountText}>up to 50% off</Text>
      </View>

      <Image
        source={AppAssets.footwearShoe}
        resizeMode="contain"
        style={styles.shoeImage}
        accessibilityLabel="Footwear offer"
      />

      <Image
        source={AppAssets.footwearBannerBg}
        resizeMode="cover"
        style={styles.rightPhoto}
        accessibilityLabel="Footwear lifestyle"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 110,
    borderRadius: AppRadii.md,
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.promoFootwearBg,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: AppSpacing.xl,
  },
  textColumn: {
    paddingStart: AppSpacing.lg,
    zIndex: 2,
    gap: 2,
  },
  brandText: {
    ...AppTypography.oldPrice,
    color: AppColors.textPrimary,
    letterSpacing: 1,
  },
  categoryText: {
    ...AppTypography.cardTitle,
    color: AppColors.textPrimary,
  },
  discountText: {
    ...AppTypography.promoTitle,
    color: AppColors.textPrimary,
  },
  shoeImage: {
    position: 'absolute',
    end: 118,
    width: 116,
    height: 116,
    transform: [{ rotate: '-28deg' }],
    zIndex: 1,
  },
  rightPhoto: {
    width: 140,
    height: 110,
    borderRadius: AppRadii.md,
  },
});
