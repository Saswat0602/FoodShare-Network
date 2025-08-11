import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import { User } from '../types/auth';

// Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: 'donor' | 'recipient' | 'organization';
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    latitude?: number;
    longitude?: number;
  };
  organizationName?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  isNewUser?: boolean;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

export interface VerifyOTPData {
  email: string;
  otp: string;
}

export interface GoogleLoginData {
  idToken: string;
  accessToken?: string;
  deviceInfo?: {
    deviceId?: string;
    platform?: string;
    version?: string;
  };
}

export interface RefreshTokenData {
  refreshToken: string;
}

// Auth Service Class
class AuthService {
  // Login
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );
    return response.data;
  }

  // Register
  async register(userData: RegisterData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTER,
      userData
    );
    return response.data;
  }

  // Logout
  async logout(refreshToken: string): Promise<void> {
    await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
  }

  // Forgot Password
  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    const response = await axiosInstance.post<{ message: string }>(
      API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
      data
    );
    return response.data;
  }

  // Reset Password
  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    const response = await axiosInstance.post<{ message: string }>(
      API_ENDPOINTS.AUTH.RESET_PASSWORD,
      data
    );
    return response.data;
  }

  // Verify OTP
  async verifyOTP(data: VerifyOTPData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      data
    );
    return response.data;
  }

  // Google Login
  async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.GOOGLE_LOGIN,
      data
    );
    return response.data;
  }

  // Refresh Token
  async refreshToken(data: RefreshTokenData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REFRESH,
      data
    );
    return response.data;
  }

  // Fetch User with Refresh Token
  async fetchUser(data: RefreshTokenData): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      API_ENDPOINTS.AUTH.FETCH_USER,
      data
    );
    return response.data;
  }

  // Get current user profile
  async getCurrentUser(): Promise<User> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  // Update user profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await axiosInstance.put(
      API_ENDPOINTS.USERS.UPDATE_PROFILE,
      userData
    );
    return response.data;
  }

  // Upload avatar
  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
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
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService; 