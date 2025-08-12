import axiosInstance, { API_ENDPOINTS } from './axiosInstance';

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
  user: any;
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
    console.log('🔐 AuthService.login called with credentials:', {
      email: credentials.email,
      password: credentials.password ? '***' : 'undefined',
    });

    console.log('🔐 Making login request to:', API_ENDPOINTS.AUTH.LOGIN);
    console.log('🔐 Full URL will be:', `${axiosInstance.defaults.baseURL}${API_ENDPOINTS.AUTH.LOGIN}`);

    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      console.log('✅ Login response received:', {
        status: response.status,
        statusText: response.statusText,
        hasUser: !!response.data.user,
        hasAccessToken: !!response.data.accessToken,
        hasRefreshToken: !!response.data.refreshToken,
        userData: response.data.user,
      });

      return response.data;
    } catch (error: any) {
      console.error('❌ Login request failed:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL,
          timeout: error.config?.timeout,
        },
      });
      throw error;
    }
  }

  // Register
  async register(userData: RegisterData): Promise<AuthResponse> {
    console.log('🔐 AuthService.register called with userData:', {
      email: userData.email,
      fullName: userData.fullName,
      role: userData.role,
      hasAddress: !!userData.address,
    });

    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REGISTER,
        userData
      );

      console.log('✅ Register response received:', {
        status: response.status,
        hasUser: !!response.data.user,
        hasAccessToken: !!response.data.accessToken,
      });

      return response.data;
    } catch (error: any) {
      console.error('❌ Register request failed:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {
    console.log('🔐 AuthService.logout called');
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
      console.log('✅ Logout successful');
    } catch (error: any) {
      console.error('❌ Logout request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Forgot Password
  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    console.log('🔐 AuthService.forgotPassword called with:', data.email);
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
        data
      );
      console.log('✅ Forgot password response received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Forgot password request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Reset Password
  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    console.log('🔐 AuthService.resetPassword called');
    try {
      const response = await axiosInstance.post<{ message: string }>(
        API_ENDPOINTS.AUTH.RESET_PASSWORD,
        data
      );
      console.log('✅ Reset password response received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Reset password request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Verify OTP
  async verifyOTP(data: VerifyOTPData): Promise<AuthResponse> {
    console.log('🔐 AuthService.verifyOTP called with email:', data.email);
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.VERIFY_OTP,
        data
      );
      console.log('✅ Verify OTP response received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Verify OTP request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Google Login
  async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
    console.log('🔐 AuthService.googleLogin called');
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.GOOGLE_LOGIN,
        data
      );
      console.log('✅ Google login response received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Google login request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Refresh Token
  async refreshToken(data: RefreshTokenData): Promise<AuthResponse> {
    console.log('🔐 AuthService.refreshToken called');
    try {
      const response = await axiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.REFRESH,
        data
      );
      console.log('✅ Refresh token response received');
      return response.data;
    } catch (error: any) {
      console.error('❌ Refresh token request failed:', {
        message: error.message,
        status: error.response?.status,
      });
      throw error;
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<any> {
    const response = await axiosInstance.get(API_ENDPOINTS.USERS.PROFILE);
    return response.data;
  }

  // Update user profile
  async updateProfile(userData: Partial<any>): Promise<any> {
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
    } as any);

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

// Create and export a singleton instance
const authService = new AuthService();
export default authService; 