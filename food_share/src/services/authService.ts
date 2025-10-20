import axiosInstance from './axiosInstance';
import { ParamBuilder } from '../utils/paramBuilder';
import { API_ENDPOINTS } from '../config/endpoints';

import { logger } from '../utils/logger';
import { LoginCredentials,
  RegisterData,
  AuthResponse,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyOTPData,
  GoogleLoginData,
  RefreshTokenData,
} from '../types/auth';
import { getStoredRefreshToken, clearAuthData } from '../utils/authPersistence';

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in login:', error);
      throw error;
    }
  }

  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in register:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = await getStoredRefreshToken();
      if (refreshToken) {
        await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
      }
      await clearAuthData();
    } catch (error: any) {
      logger.error('Error in logout:', error);
      // Even if server logout fails, ensure local cleanup
      await clearAuthData();
      throw error;
    }
  }

  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        data
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in forgot password:', error);
      throw error;
    }
  }

  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.RESET_PASSWORD,
        data
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in reset password:', error);
      throw error;
    }
  }

  async verifyOTP(data: VerifyOTPData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        data
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in verify OTP:', error);
      throw error;
    }
  }

  async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.GOOGLE_LOGIN,
        data
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in Google login:', error);
      throw error;
    }
  }

  async refreshToken(data: RefreshTokenData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REFRESH,
        data
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in refresh token:', error);
      throw error;
    }
  }

  async fetchUser(refreshToken: string): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.FETCH_USER,
        { refreshToken }
      );
      return response.data;
    } catch (error: any) {
      logger.error('Error in fetch user:', error);
      throw error;
    }
  }

  async getProfile(): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.AUTH.PROFILE);
      return response.data;
    } catch (error: any) {
      logger.error('Error in get profile:', error);
      throw error;
    }
  }
}

const authService = new AuthService();
export default authService; 