import { useCallback, useState } from 'react';

import { useToast } from '../../../../core/components/AppToast';
import { Validators } from '../../../../core/utils/validators';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { loginUser } from '../../state/authSlice';

interface LoginErrors {
  email?: string | null;
  password?: string | null;
}

export function useLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});

  const dispatch = useAppDispatch();
  const isSubmitting = useAppSelector((state) => state.auth.isLoading);
  const { showError, showSuccess } = useToast();

  const onEmailChange = useCallback((value: string) => {
    setEmail(value);
    setErrors((prev) => (prev.email ? { ...prev, email: null } : prev));
  }, []);

  const onPasswordChange = useCallback((value: string) => {
    setPassword(value);
    setErrors((prev) => (prev.password ? { ...prev, password: null } : prev));
  }, []);

  const submit = useCallback(async (): Promise<boolean> => {
    const emailError = Validators.validateEmail(email);
    const passwordError = Validators.validateLoginPassword(password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return false;
    }

    setErrors({});
    const action = await dispatch(
      loginUser({
        email: email.trim(),
        password,
      }),
    );

    if (loginUser.fulfilled.match(action)) {
      showSuccess(`Welcome back, ${action.payload.user.name}`);
      return true;
    }

    showError(action.payload ?? 'Login failed. Please try again.');
    return false;
  }, [dispatch, email, password, showError, showSuccess]);

  return {
    email,
    password,
    errors,
    isSubmitting,
    onEmailChange,
    onPasswordChange,
    submit,
  };
}
