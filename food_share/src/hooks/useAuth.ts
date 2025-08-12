import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import authService, {
  LoginCredentials,
  RegisterData,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyOTPData,
  GoogleLoginData,
} from '../services/authService';
import googleSignInService from '../services/googleSignInService';
import { setUser, resetAuth, setToken } from '../redux/slices/authSlice';
import { AppDispatch } from '../redux/store';
import { performLocalLogout } from '../utils/authUtils';
import { persistAuthData } from '../utils/authPersistence';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    console.log('🔐 useAuth.login called with credentials:', {
      email: credentials.email,
      password: credentials.password ? '***' : 'undefined',
    });

    setLoading(true);
    setError(null);
    
    try {
      console.log('🔐 Calling authService.login...');
      const { user, accessToken, refreshToken } = await authService.login(credentials);
      
      console.log('✅ Login successful, persisting auth data');
      await persistAuthData(user, accessToken, refreshToken);

      // Update Redux
      dispatch(setUser(user));
      dispatch(setToken(accessToken));
      console.log('✅ User and token set in Redux');
      
      return true;
    } catch (err: any) {
      console.error('❌ Login failed in useAuth hook:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText,
        stack: err.stack,
      });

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
      await persistAuthData(user, accessToken, refreshToken);
      dispatch(setUser(user));
      dispatch(setToken(accessToken));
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
      await performLocalLogout(dispatch);
    } catch (error) {
      console.error('Logout error:', error);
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
      await persistAuthData(user, accessToken, refreshToken);
      dispatch(setUser(user));
      dispatch(setToken(accessToken));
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
  const googleLogin = useCallback(async (): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      // First, get Google user info from Google Sign-In
      const googleUser = await googleSignInService.signIn();
      
      // Prepare device info
      const deviceInfo = {
        deviceId: await DeviceInfo.getUniqueId(),
        platform: Platform.OS,
        version: DeviceInfo.getVersion(),
      };

      // Send to backend
      const { user, accessToken, refreshToken, isNewUser } = await authService.googleLogin({
        idToken: googleUser.idToken,
        accessToken: googleUser.accessToken,
        deviceInfo,
      });

      // Store tokens and user data
      await persistAuthData(user, accessToken, refreshToken);

      // Update Redux
      dispatch(setUser(user));
      dispatch(setToken(accessToken));
      
      // Log success with user status
      console.log('✅ Google login successful:', {
        email: user.email,
        isNewUser: isNewUser || false,
      });

      return true;
    } catch (err: any) {
      console.error('❌ Google login error:', err);
      
      // Try to sign out from Google on failure
      try {
        await googleSignInService.signOut();
      } catch (signOutError) {
        console.error('Error signing out from Google after failed login:', signOutError);
      }

      const errorMessage = err.response?.data?.message || err.message || 'Google login failed.';
      setError(errorMessage);
      return false;
    } finally {
      setLoading(false);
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
    loading,
    error,
    clearError: () => setError(null),
  };
}; 