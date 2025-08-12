import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import authService, {
  LoginCredentials,
  RegisterData,
  // ForgotPasswordData,
  // ResetPasswordData,
  // VerifyOTPData,
  GoogleLoginData,
} from '../services/authService';
import { getErrorMessage } from '../utils/errorUtils';
import { setUser, resetAuth, fetchUserWithToken, loginUser, registerUser, setToken } from '../redux/slices/authSlice';
import { AppDispatch } from '../redux/store';

export const useAuthWeb = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const result = await dispatch(loginUser(credentials));
      if (loginUser.fulfilled.match(result)) {
        return true;
      }
      setError((result.payload as string) || 'Login failed. Please try again.');
      return false;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Login failed. Please try again.'));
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
      const result = await dispatch(registerUser(userData));
      if (registerUser.fulfilled.match(result)) {
        return true;
      }
      setError((result.payload as string) || 'Registration failed. Please try again.');
      return false;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Registration failed. Please try again.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Logout
  const logout = useCallback(async (): Promise<void> => {
    try {
      // Get refresh token from localStorage
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        // Logout from backend
        await authService.logout(refreshToken);
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear localStorage and reset state
      localStorage.removeItem('refreshToken');
      dispatch(resetAuth());
      console.log('✅ Logout completed');
    }
  }, [dispatch]);

  // Forgot Password
  const forgotPassword = useCallback(async (email: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await authService.forgotPassword({ email });
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to send reset email.'));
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
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to reset password.'));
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
      const { user, refreshToken, accessToken } = await authService.verifyOTP({ email, otp });
      
      // Store only refresh token in localStorage
      localStorage.setItem('refreshToken', refreshToken);
      
      dispatch(setUser(user));
      if (accessToken) {
        dispatch(setToken(accessToken));
      }
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Invalid OTP. Please try again.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Google Login
  const googleLogin = useCallback(async (googleData: GoogleLoginData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { user, refreshToken, accessToken, isNewUser } = await authService.googleLogin(googleData);

      // Store only refresh token in localStorage
      localStorage.setItem('refreshToken', refreshToken);

      dispatch(setUser(user));
      if (accessToken) {
        dispatch(setToken(accessToken));
      }
      
      console.log('✅ Google login successful:', {
        email: user.email,
        isNewUser: isNewUser || false,
      });

      return true;
    } catch (err: unknown) {
      console.error('❌ Google login error:', err);
      setError(getErrorMessage(err, 'Google login failed.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // Check if user is authenticated
  const checkAuthStatus = useCallback(async (): Promise<boolean> => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        // Try to fetch user data using refresh token
        const result = await dispatch(fetchUserWithToken(refreshToken));
        return fetchUserWithToken.fulfilled.match(result);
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