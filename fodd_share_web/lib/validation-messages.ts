// Validation error messages for authentication forms
export const AUTH_ERROR_MESSAGES = {
  // Login form errors
  login: {
    email: {
      required: "Please enter your email address",
      invalid: "Please enter a valid email address",
      notFound: "Email address not found",
    },
    password: {
      required: "Please enter your password",
      incorrect: "Incorrect password",
      tooShort: "Password must be at least 6 characters",
    },
    general: {
      invalidCredentials: "Invalid email or password",
      networkError: "Network error. Please try again.",
      serverError: "Server error. Please try again later.",
    },
  },

  // Register form errors
  register: {
    firstName: {
      required: "First name is required",
      tooShort: "First name must be at least 2 characters",
    },
    lastName: {
      required: "Last name is required",
      tooShort: "Last name must be at least 2 characters",
    },
    email: {
      required: "Email is required",
      invalid: "Please enter a valid email address",
      alreadyExists: "Email address already registered",
    },
    phone: {
      required: "Phone number is required",
      invalid: "Please enter a valid phone number",
    },
    address: {
      required: "Address is required",
      tooShort: "Address must be at least 5 characters",
    },
    password: {
      required: "Password is required",
      tooShort: "Password must be at least 6 characters",
      weak: "Password is too weak. Use at least 6 characters with letters and numbers.",
    },
    confirmPassword: {
      required: "Please confirm your password",
      mismatch: "Passwords don't match",
    },
    general: {
      networkError: "Network error. Please try again.",
      serverError: "Server error. Please try again later.",
    },
  },

  // Forgot password form errors
  forgotPassword: {
    email: {
      required: "Please enter your email address",
      invalid: "Please enter a valid email address",
      notFound: "Email address not found",
    },
    general: {
      networkError: "Network error. Please try again.",
      serverError: "Server error. Please try again later.",
      tooManyRequests: "Too many requests. Please try again later.",
    },
    success: {
      emailSent: "Password reset link sent to your email",
    },
  },
} as const;

// Validation functions
export const validateEmail = (email: string): string | null => {
  if (!email.trim()) {
    return AUTH_ERROR_MESSAGES.login.email.required;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return AUTH_ERROR_MESSAGES.login.email.invalid;
  }
  
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password.trim()) {
    return AUTH_ERROR_MESSAGES.login.password.required;
  }
  
  if (password.length < 6) {
    return AUTH_ERROR_MESSAGES.login.password.tooShort;
  }
  
  return null;
};

export const validateRequired = (value: string, fieldName: string): string | null => {
  if (!value.trim()) {
    return `${fieldName} is required`;
  }
  return null;
};

export const validatePasswordMatch = (password: string, confirmPassword: string): string | null => {
  if (password !== confirmPassword) {
    return AUTH_ERROR_MESSAGES.register.confirmPassword.mismatch;
  }
  return null;
};
