import { useCallback, useState } from 'react';

import { useToast } from '../../../../core/components/AppToast';
import { Validators } from '../../../../core/utils/validators';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { registerUser } from '../../state/authSlice';

interface RegisterErrors {
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  password?: string | null;
}

export function useRegisterForm() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});

  const dispatch = useAppDispatch();
  const isSubmitting = useAppSelector((state) => state.auth.isLoading);
  const { showError, showSuccess } = useToast();

  const onFullNameChange = useCallback((value: string) => {
    setFullName(value);
    setErrors((prev) => (prev.fullName ? { ...prev, fullName: null } : prev));
  }, []);

  const onPhoneChange = useCallback((value: string) => {
    setPhone(value);
    setErrors((prev) => (prev.phone ? { ...prev, phone: null } : prev));
  }, []);

  const onEmailChange = useCallback((value: string) => {
    setEmail(value);
    setErrors((prev) => (prev.email ? { ...prev, email: null } : prev));
  }, []);

  const onPasswordChange = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => (prev.password ? { ...prev, password: null } : prev));
  }, []);

  const submit = useCallback(async (): Promise<boolean> => {
    const fullNameError = Validators.validateFullName(fullName);
    const phoneError = Validators.validateEgyptianPhone(phone);
    const emailError = Validators.validateEmail(email);
    const passwordError = Validators.validateRegisterPassword(password);

    if (fullNameError || phoneError || emailError || passwordError) {
      setErrors({
        fullName: fullNameError,
        phone: phoneError,
        email: emailError,
        password: passwordError,
      });
      return false;
    }

    setErrors({});
    const action = await dispatch(
      registerUser({
        name: fullName.trim(),
        email: email.trim(),
        password,
        rePassword: password,
        phone: phone.trim(),
      }),
    );

    if (registerUser.fulfilled.match(action)) {
      showSuccess('Account created successfully.');
      return true;
    }

    showError(action.payload ?? 'Registration failed. Please try again.');
    return false;
  }, [dispatch, email, fullName, password, phone, showError, showSuccess]);

  return {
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
  };
}
