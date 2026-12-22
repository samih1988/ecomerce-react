import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useRef } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '../../../../core/components/AppButton';
import { AppTextField, AppTextFieldRef } from '../../../../core/components/AppTextField';
import { useToast } from '../../../../core/components/AppToast';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { AppAssets } from '../../../../core/constants/appAssets';
import {
  AppColors,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { AuthStackParamList } from '../../../../navigation/types';
import { useLoginForm } from '../hooks/useLoginForm';

export function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const passwordInputRef = useRef<AppTextFieldRef>(null);
  const { showInfo } = useToast();
  const { authMaxWidth, isSmallPhone, scaleSize } = useResponsive();
  const {
    email,
    password,
    errors,
    isSubmitting,
    onEmailChange,
    onPasswordChange,
    submit,
  } = useLoginForm();

  const logoWidth = scaleSize(210);
  const logoHeight = scaleSize(64);
  const logoVerticalMargin = isSmallPhone ? AppSpacing.lg : AppSpacing.xl;

  const handleSubmit = async () => {
    await submit();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={authMaxWidth}>
            <View style={[styles.logoWrapper, { marginVertical: logoVerticalMargin }]}>
              <Image
                source={AppAssets.routeLogoWhite}
                resizeMode="contain"
                style={{ width: logoWidth, height: logoHeight }}
                accessibilityLabel="Route logo"
                testID="login.logo"
              />
            </View>

            <View style={styles.headerBlock}>
              <Text style={styles.title}>Welcome Back To Route</Text>
              <Text style={styles.subtitle}>Please sign in with your mail</Text>
            </View>

            <View style={styles.formBlock}>
              <AppTextField
                label="User Name"
                placeholder="enter your name"
                value={email}
                onChangeText={onEmailChange}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                editable={!isSubmitting}
                containerTestID="login.input.email"
              />

              <AppTextField
                ref={passwordInputRef}
                label="Password"
                placeholder="enter your password"
                value={password}
                onChangeText={onPasswordChange}
                error={errors.password}
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                editable={!isSubmitting}
                containerTestID="login.input.password"
                togglePasswordTestID="login.button.togglePassword"
              />

              <Pressable
                accessibilityRole="button"
                hitSlop={AppTouchTargets.hitSlopStandard}
                onPress={() => showInfo('Password recovery is coming soon.')}
                style={styles.forgotWrapper}
                testID="login.link.forgotPassword"
              >
                <Text style={styles.forgotText}>Forgot password</Text>
              </Pressable>

              <AppButton
                label="Login"
                variant="inverse"
                onPress={handleSubmit}
                isLoading={isSubmitting}
                style={styles.submitButton}
                testID="login.button.submit"
              />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Don’t have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  hitSlop={AppTouchTargets.hitSlopStandard}
                  onPress={() => navigation.navigate('Register')}
                  testID="login.link.createAccount"
                >
                  <Text style={styles.footerLink}>Create Account</Text>
                </Pressable>
              </View>
            </View>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: AppSpacing.xxl,
  },
  logoWrapper: {
    alignItems: 'center',
  },
  headerBlock: {
    marginBottom: AppSpacing.xl,
  },
  title: {
    ...AppTypography.titleLarge,
    color: AppColors.textInverse,
    textAlign: 'auto',
  },
  subtitle: {
    ...AppTypography.subtitle,
    color: AppColors.textInverseMuted,
    marginTop: AppSpacing.xxs,
    textAlign: 'auto',
  },
  formBlock: {
    width: '100%',
  },
  forgotWrapper: {
    alignSelf: 'flex-end',
    minHeight: AppTouchTargets.minSize,
    justifyContent: 'center',
    marginTop: -AppSpacing.xs,
    marginBottom: AppSpacing.lg,
  },
  forgotText: {
    ...AppTypography.link,
    color: AppColors.textInverse,
  },
  submitButton: {
    marginTop: AppSpacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: AppSpacing.lg,
  },
  footerText: {
    ...AppTypography.link,
    color: AppColors.textInverse,
  },
  footerLink: {
    ...AppTypography.linkMedium,
    color: AppColors.textInverse,
    textDecorationLine: 'underline',
  },
});
