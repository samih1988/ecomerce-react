const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;
const STRONG_PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*[0-9]).{6,}$/;

export const Validators = {
  validateEmail(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Email address is required.';
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return null;
  },

  validateLoginPassword(value: string): string | null {
    if (!value) {
      return 'Password is required.';
    }
    if (value.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return null;
  },

  validateRegisterPassword(value: string): string | null {
    if (!value) {
      return 'Password is required.';
    }
    if (!STRONG_PASSWORD_REGEX.test(value)) {
      return 'Password must be at least 6 characters and include letters and numbers.';
    }
    return null;
  },

  validateFullName(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Full name is required.';
    }
    if (trimmed.length < 3) {
      return 'Full name must be at least 3 characters.';
    }
    return null;
  },

  validateEgyptianPhone(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Mobile number is required.';
    }
    if (!EGYPT_PHONE_REGEX.test(trimmed)) {
      return 'Enter a valid 11-digit Egyptian mobile number.';
    }
    return null;
  },
} as const;
