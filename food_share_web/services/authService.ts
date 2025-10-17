import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyOTPData,
  GoogleLoginData,
  RefreshTokenData,
} from '../types/auth';
import { User } from '../types/user';

// Auth Service Class
class AuthService {
  // Login
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in login:', error);
      throw error;
    }
  }

  // Register
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in register:', error);
      throw error;
    }
  }

  // Logout - No longer needed, handled by Redux
  // async logout(refreshToken: string): Promise<void> {
  //   try {
  //     await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
  //   } catch (error: any) {
  //     console.error('Error in logout:', error);
  //     throw error;
  //   }
  // }

  // Forgot Password
  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in forgot password:', error);
      throw error;
    }
  }

  // Reset Password
  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.RESET_PASSWORD,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in reset password:', error);
      throw error;
    }
  }

  // Verify OTP
  async verifyOTP(data: VerifyOTPData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in verify OTP:', error);
      throw error;
    }
  }

  // Google Login
  async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.GOOGLE_LOGIN,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in Google login:', error);
      throw error;
    }
  }

  // Refresh Token
  async refreshToken(data: RefreshTokenData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REFRESH,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in refresh token:', error);
      throw error;
    }
  }

  // Fetch User with Refresh Token
  async fetchUser(data: RefreshTokenData): Promise<AuthResponse> {
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.FETCH_USER,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in fetch user:', error);
      throw error;
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<User> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
      return response.data;
    } catch (error: any) {
      console.error('Error in get current user:', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await axiosInstance.put(
        API_ENDPOINTS.USERS.UPDATE_PROFILE,
        userData
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in update profile:', error);
      throw error;
    }
  }

  // Upload avatar
  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as unknown as Blob);

      const response = await axiosInstance.post(
        API_ENDPOINTS.USERS.UPLOAD_AVATAR,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error('Error in upload avatar:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService; 