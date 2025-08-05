import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService, {
  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyOTPData,
  GoogleLoginData,
} from '../services/authService';
import { setUser, resetAuth } from '../redux/slices/authSlice';
import { AppDispatch } from '../redux/store';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { user, accessToken, refreshToken } = await authService.login(credentials);
      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(user)],
      ]);
      dispatch(setUser(user));
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Register
  const register = useCallback(async (userData: RegisterData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { user, accessToken, refreshToken } = await authService.register(userData);
      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(user)],
      ]);
      dispatch(setUser(user));
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Logout
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
      dispatch(resetAuth());
    }
  }, [dispatch]);

  // Forgot Password
  const forgotPassword = useCallback(async (email: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await authService.forgotPassword({ email });
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to send reset email.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset Password
  const resetPassword = useCallback(async (token: string, newPassword: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await authService.resetPassword({ token, newPassword });
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to reset password.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify OTP
  const verifyOTP = useCallback(async (email: string, otp: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { user, accessToken, refreshToken } = await authService.verifyOTP({ email, otp });
      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(user)],
      ]);
      dispatch(setUser(user));
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Invalid OTP. Please try again.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Google Login
  const googleLogin = useCallback(async (idToken: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { user, accessToken, refreshToken } = await authService.googleLogin({ idToken });
      await AsyncStorage.multiSet([
        ['accessToken', accessToken],
        ['refreshToken', refreshToken],
        ['user', JSON.stringify(user)],
      ]);
      dispatch(setUser(user));
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Google login failed.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Check if user is authenticated
  const checkAuthStatus = useCallback(async (): Promise<boolean> => {
    try {
      const [accessToken, userString] = await AsyncStorage.multiGet([
        'accessToken',
        'user',
      ]);
      if (accessToken[1] && userString[1]) {
        const user = JSON.parse(userString[1]);
        dispatch(setUser(user));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error checking auth status:', error);
      return false;
    }
  }, [dispatch]);

  return {
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyOTP,
    googleLogin,
    checkAuthStatus,
    loading,
    error,
    clearError: () => setError(null),
  };
}; 