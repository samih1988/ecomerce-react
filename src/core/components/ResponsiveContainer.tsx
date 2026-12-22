import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useResponsive } from '../utils/useResponsive';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
  withPadding?: boolean;
}

export function ResponsiveContainer({
  children,
  maxWidth,
  style,
  withPadding = true,
}: ResponsiveContainerProps) {
  const { contentMaxWidth, horizontalPadding } = useResponsive();
  const resolvedMaxWidth = maxWidth ?? contentMaxWidth;
  const flattened = StyleSheet.flatten(style);
  const shouldFill = flattened?.flex !== undefined;

  return (
    <View
      style={[
        styles.outer,
        shouldFill && styles.fill,
        withPadding && { paddingHorizontal: horizontalPadding },
      ]}
    >
      <View style={[styles.inner, { maxWidth: resolvedMaxWidth }, style]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    alignItems: 'center',
  },
  fill: {
    flex: 1,
  },
  inner: {
    width: '100%',
  },
});
