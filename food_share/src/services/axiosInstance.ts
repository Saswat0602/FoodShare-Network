import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';
import { API_ENDPOINTS } from '../config/endpoints';
import { ApiValidator } from '../utils/apiValidator';
import { getAccessToken, getRefreshToken, updateTokens, clearAuthData } from '../utils/secureTokenStorage';
import { handleError, logError, AppError } from '../utils/errorHandler';
import { handleLogout } from '../utils/logoutHandler';
import { logger } from '../utils/logger';

// Create axios instance with lazy-loaded configuration
const createAxiosInstance = (): AxiosInstance => {
  try {
    const API_BASE_URL = API_CONFIG.BASE_URL;
    const API_TIMEOUT = API_CONFIG.TIMEOUT;


    return axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    logger.error('Failed to initialize axios instance:', error, 'AxiosInstance');
    // Fallback configuration for development
    return axios.create({
      baseURL: 'http://172.16.6.5:5500/api/v1',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};

// Create the axios instance
const axiosInstance: AxiosInstance = createAxiosInstance();


// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      logger.error('Error getting token:', error, 'AxiosInstance');
    }
    return config;
  },
  (error) => {
    logger.error('Request interceptor error:', error, 'AxiosInstance');
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and validate responses
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Validate API response format
    try {
      if (response.data) {
        ApiValidator.validateResponse(response.data);
      }
    } catch (validationError) {
      logger.warn('API Response validation failed:', validationError, 'AxiosInstance');
    }
    return response;
  },
       async (error) => {
       const appError = handleError(error);
       logError(appError, 'Response Interceptor');

       // Only log errors for non-401 status codes to reduce noise
       if (error.response?.status !== 401) {
         logger.error('Response Error:', {
           status: error.response?.status,
           url: error.config?.url,
           method: error.config?.method?.toUpperCase(),
           message: error.message,
         }, 'AxiosInstance');
       }

       const originalRequest = error.config;

       // Handle 401 errors and token refresh
       if (error.response?.status === 401 && !originalRequest._retry) {
         originalRequest._retry = true;

        try {
          const refreshToken = await getRefreshToken();
          if (refreshToken) {
            const response = await axios.post(`${API_CONFIG.BASE_URL}/auth/refresh`, {
              refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;
            
            await updateTokens(accessToken, newRefreshToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return axiosInstance(originalRequest);
          } else {
            await handleLogout();
          }
         } catch (refreshError) {
           logger.error('Token refresh failed:', refreshError, 'AxiosInstance');
           await handleLogout();
         }
       }

       if (error.response?.status === 401) {
         await handleLogout();
       }

       return Promise.reject(appError);
     }
);

// Re-export endpoints for backward compatibility
export { API_ENDPOINTS };


export default axiosInstance; 