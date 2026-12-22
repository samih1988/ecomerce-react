import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { mapErrorToAppError } from '../../../../core/api/apiError';
import { AppButton } from '../../../../core/components/AppButton';
import { useToast } from '../../../../core/components/AppToast';
import { ResponsiveContainer } from '../../../../core/components/ResponsiveContainer';
import { AppAssets } from '../../../../core/constants/appAssets';
import { SecureStorage } from '../../../../core/storage/secureStorage';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme';
import { useResponsive } from '../../../../core/utils/useResponsive';
import { Validators } from '../../../../core/utils/validators';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { logoutUser, setSession } from '../../../auth/state/authSlice';
import { ProfileApi } from '../../data/profileApi';

type EditableFieldKey = 'name' | 'email' | 'phone' | 'address';

interface AccountFieldRowProps {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  editable: boolean;
  onEditPress: () => void;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  secureTextEntry?: boolean;
  error?: string | null;
}

function AccountFieldRow({
  label,
  value,
  onChangeText,
  editable,
  onEditPress,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  error,
}: AccountFieldRowProps) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.fieldBox,
          editable && styles.fieldBoxActive,
          Boolean(error) && styles.fieldBoxError,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor={AppColors.primaryMuted}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          style={styles.fieldInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${label}`}
          hitSlop={AppTouchTargets.hitSlopIcon24}
          onPress={onEditPress}
          style={styles.editButton}
        >
          <Ionicons
            name={editable ? 'checkmark-outline' : 'pencil-outline'}
            size={AppIconSizes.md}
            color={AppColors.textPrimary}
          />
        </Pressable>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { authMaxWidth } = useResponsive();
  const { showError, showInfo, showSuccess } = useToast();
  const user = useAppSelector((state) => state.auth.user);
  const token = useAppSelector((state) => state.auth.token);

  const [fullName, setFullName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [activeField, setActiveField] = useState<EditableFieldKey | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  }>({});

  const firstName = (user?.name ?? 'Customer').split(' ')[0];

  const toggleEdit = (field: EditableFieldKey) => {
    setActiveField((current) => (current === field ? null : field));
  };

  const handleSave = async () => {
    const nameError = Validators.validateFullName(fullName);
    const emailError = Validators.validateEmail(email);
    const phoneError = phone.trim()
      ? Validators.validateEgyptianPhone(phone)
      : null;

    if (nameError || emailError || phoneError) {
      setFieldErrors({ name: nameError, email: emailError, phone: phoneError });
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const payload: { name: string; email?: string; phone?: string } = {
        name: fullName.trim(),
      };
      if (email.trim() !== (user?.email ?? '')) {
        payload.email = email.trim();
      }
      if (phone.trim()) {
        payload.phone = phone.trim();
      }

      const response = await ProfileApi.updateProfile(payload);
      const updatedUser = {
        name: response.user?.name?.trim() || fullName.trim(),
        email: response.user?.email?.trim() || email.trim(),
        role: response.user?.role ?? user?.role,
      };

      if (token) {
        await SecureStorage.saveSession(token, updatedUser);
        dispatch(setSession({ token, user: updatedUser }));
      }

      setActiveField(null);
      setIsDirty(false);
      showSuccess('Profile updated successfully.');
    } catch (error) {
      showError(mapErrorToAppError(error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await dispatch(logoutUser());
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <ResponsiveContainer maxWidth={authMaxWidth}>
            <Image
              source={AppAssets.routeLogoBlue}
              resizeMode="contain"
              style={styles.logo}
              accessibilityLabel="Route logo"
            />

            <View style={styles.greetingBlock}>
              <Text style={styles.greeting}>Welcome, {firstName}</Text>
              <Text style={styles.subEmail}>{user?.email ?? ''}</Text>
            </View>

            <AccountFieldRow
              label="Your full name"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                setIsDirty(true);
              }}
              editable={activeField === 'name'}
              onEditPress={() => toggleEdit('name')}
              placeholder="Enter your full name"
              error={fieldErrors.name}
            />

            <AccountFieldRow
              label="Your E-mail"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setIsDirty(true);
              }}
              editable={activeField === 'email'}
              onEditPress={() => toggleEdit('email')}
              placeholder="Enter your email"
              keyboardType="email-address"
              error={fieldErrors.email}
            />

            <AccountFieldRow
              label="Your password"
              value="••••••••••••••••"
              editable={false}
              secureTextEntry
              onEditPress={() =>
                showInfo('Password update is coming soon.')
              }
            />

            <AccountFieldRow
              label="Your mobile number"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                setIsDirty(true);
              }}
              editable={activeField === 'phone'}
              onEditPress={() => toggleEdit('phone')}
              placeholder="01XXXXXXXXX"
              keyboardType="phone-pad"
              error={fieldErrors.phone}
            />

            <AccountFieldRow
              label="Your Address"
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                setIsDirty(true);
              }}
              editable={activeField === 'address'}
              onEditPress={() => toggleEdit('address')}
              placeholder="Add your shipping address"
            />

            {isDirty ? (
              <AppButton
                label="Save Changes"
                variant="primary"
                onPress={handleSave}
                isLoading={isSaving}
                style={styles.saveButton}
                testID="account.button.save"
              />
            ) : null}

            <AppButton
              label="Sign Out"
              variant="outline"
              onPress={handleSignOut}
              isLoading={isSigningOut}
              style={styles.signOutButton}
              testID="account.button.signOut"
            />
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.xxl,
  },
  logo: {
    width: 66,
    height: 22,
    marginBottom: AppSpacing.lg,
  },
  greetingBlock: {
    marginBottom: AppSpacing.xl,
  },
  greeting: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
  },
  subEmail: {
    ...AppTypography.body,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  fieldBlock: {
    marginBottom: AppSpacing.lg,
  },
  fieldLabel: {
    ...AppTypography.sectionTitle,
    color: AppColors.textPrimary,
    marginBottom: AppSpacing.xs,
  },
  fieldBox: {
    height: 54,
    borderRadius: AppRadii.md,
    borderWidth: 1,
    borderColor: AppColors.borderSubtle,
    backgroundColor: AppColors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: AppSpacing.md,
    paddingEnd: AppSpacing.xs,
  },
  fieldBoxActive: {
    borderColor: AppColors.primary,
    borderWidth: 1.5,
  },
  fieldBoxError: {
    borderColor: AppColors.error,
  },
  fieldInput: {
    flex: 1,
    ...AppTypography.body,
    color: AppColors.textPrimary,
  },
  editButton: {
    minWidth: AppTouchTargets.minSize,
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...AppTypography.caption,
    color: AppColors.error,
    marginTop: AppSpacing.xxs,
  },
  saveButton: {
    marginTop: AppSpacing.xs,
    marginBottom: AppSpacing.sm,
  },
  signOutButton: {
    marginTop: AppSpacing.xs,
  },
});
