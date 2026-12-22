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
import { useRegisterForm } from '../hooks/useRegisterForm';

export function RegisterScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const phoneInputRef = useRef<AppTextFieldRef>(null);
  const emailInputRef = useRef<AppTextFieldRef>(null);
  const passwordInputRef = useRef<AppTextFieldRef>(null);
  const { authMaxWidth, isSmallPhone, scaleSize } = useResponsive();

  const {
    fullName,
    phone,
    email,
    password,
    errors,
    isSubmitting,
    onFullNameChange,
    onPhoneChange,
    onEmailChange,
    onPasswordChange,
    submit,
  } = useRegisterForm();

  const logoWidth = scaleSize(220);
  const logoHeight = scaleSize(68);
  const logoMarginTop = isSmallPhone ? AppSpacing.xl : AppSpacing.xxxl;
  const logoMarginBottom = isSmallPhone ? AppSpacing.lg : AppSpacing.xxl;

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
            <View
              style={[
                styles.logoWrapper,
                { marginTop: logoMarginTop, marginBottom: logoMarginBottom },
              ]}
            >
              <Image
                source={AppAssets.routeLogoWhite}
                resizeMode="contain"
                style={{ width: logoWidth, height: logoHeight }}
                accessibilityLabel="Route logo"
                testID="register.logo"
              />
            </View>

            <View style={styles.formBlock}>
              <AppTextField
                label="Full Name"
                placeholder="enter your full name"
                value={fullName}
                onChangeText={onFullNameChange}
                error={errors.fullName}
                autoCapitalize="words"
                textContentType="name"
                autoComplete="name"
                returnKeyType="next"
                onSubmitEditing={() => phoneInputRef.current?.focus()}
                editable={!isSubmitting}
                containerTestID="register.input.fullName"
              />

              <AppTextField
                ref={phoneInputRef}
                label="Mobile Number"
                placeholder="enter your mobile no."
                value={phone}
                onChangeText={onPhoneChange}
                error={errors.phone}
                keyboardType="phone-pad"
                maxLength={11}
                textContentType="telephoneNumber"
                autoComplete="tel"
                returnKeyType="next"
                onSubmitEditing={() => emailInputRef.current?.focus()}
                editable={!isSubmitting}
                containerTestID="register.input.phone"
              />

              <AppTextField
                ref={emailInputRef}
                label="E-mail address"
                placeholder="enter your email address"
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
                containerTestID="register.input.email"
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
                textContentType="newPassword"
                autoComplete="password-new"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                editable={!isSubmitting}
                containerTestID="register.input.password"
                togglePasswordTestID="register.button.togglePassword"
              />

              <AppButton
                label="Sign up"
                variant="inverse"
                onPress={handleSubmit}
                isLoading={isSubmitting}
                style={styles.submitButton}
                testID="register.button.submit"
              />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  hitSlop={AppTouchTargets.hitSlopStandard}
                  onPress={() => navigation.navigate('Login')}
                  testID="register.link.signIn"
                >
                  <Text style={styles.footerLink}>Sign in</Text>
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
  formBlock: {
    width: '100%',
  },
  submitButton: {
    marginTop: AppSpacing.lg,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: AppSpacing.xl,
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
