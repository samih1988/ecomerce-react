import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppAssets } from '../../../../core/constants/appAssets';
import { AppColors } from '../../../../core/theme';

export function SplashScreen() {
  return (
    <View style={styles.container} testID="splash.container">
      <Image
        source={AppAssets.splashBackground}
        resizeMode="cover"
        style={styles.background}
        accessibilityLabel="Route splash"
        testID="splash.logo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  background: {
    width: '100%',
    height: '100%',
  },
});
