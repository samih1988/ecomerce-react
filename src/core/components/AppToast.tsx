import Ionicons from 'react-native-vector-icons/Ionicons';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTypography,
} from '../theme';

type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 3200;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    (type: ToastType, message: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      setToast({ id: Date.now(), type, message });
      translateY.setValue(-100);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();

      timeoutRef.current = setTimeout(() => {
        hideToast();
      }, TOAST_DURATION_MS);
    },
    [hideToast, opacity, translateY],
  );

  const showSuccess = useCallback(
    (message: string) => showToast('success', message),
    [showToast],
  );
  const showError = useCallback(
    (message: string) => showToast('error', message),
    [showToast],
  );
  const showInfo = useCallback(
    (message: string) => showToast('info', message),
    [showToast],
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const iconName =
    toast?.type === 'success'
      ? 'checkmark-circle'
      : toast?.type === 'error'
        ? 'alert-circle'
        : 'information-circle';

  const backgroundColor =
    toast?.type === 'success'
      ? AppColors.toastSuccessBg
      : toast?.type === 'error'
        ? AppColors.toastErrorBg
        : AppColors.toastInfoBg;

  return (
    <ToastContext.Provider value={{ showToast, showSuccess, showError, showInfo }}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={[styles.overlay, { top: insets.top + AppSpacing.sm }]}
        >
          <Animated.View
            accessibilityLiveRegion="polite"
            style={[
              styles.toast,
              {
                backgroundColor,
                opacity,
                transform: [{ translateY }],
              },
            ]}
          >
            <Pressable onPress={hideToast} style={styles.toastContent}>
              <Ionicons
                name={iconName}
                size={AppIconSizes.md}
                color={AppColors.textInverse}
              />
              <Text style={styles.message} numberOfLines={3}>
                {toast.message}
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return context;
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    start: AppSpacing.md,
    end: AppSpacing.md,
    alignItems: 'center',
    zIndex: 999,
  },
  toast: {
    width: '100%',
    maxWidth: 480,
    borderRadius: AppRadii.md,
    ...AppShadows.toast,
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.sm,
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.sm,
  },
  message: {
    flex: 1,
    ...AppTypography.toast,
    color: AppColors.textInverse,
  },
});
