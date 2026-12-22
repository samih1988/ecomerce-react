import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 430;
const SMALL_PHONE_BREAKPOINT = 360;
const TABLET_BREAKPOINT = 600;
const DESKTOP_BREAKPOINT = 1024;

export interface ResponsiveInfo {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  horizontalPadding: number;
  authMaxWidth: number;
  contentMaxWidth: number;
  scaleSize: (size: number) => number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();

  const isSmallPhone = width < SMALL_PHONE_BREAKPOINT;
  const isTablet = width >= TABLET_BREAKPOINT && width < DESKTOP_BREAKPOINT;
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  const isPhone = width < TABLET_BREAKPOINT;

  const horizontalPadding = isSmallPhone ? 12 : isPhone ? 16 : isTablet ? 24 : 32;
  const authMaxWidth = 480;
  const contentMaxWidth = isDesktop ? 1200 : isTablet ? 768 : width;

  const ratio = clamp(width / BASE_WIDTH, 0.85, 1.15);
  const scaleSize = (size: number) => Math.round(size * ratio);

  return {
    width,
    height,
    isSmallPhone,
    isPhone,
    isTablet,
    isDesktop,
    horizontalPadding,
    authMaxWidth,
    contentMaxWidth,
    scaleSize,
  };
}
