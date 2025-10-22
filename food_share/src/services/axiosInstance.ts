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

    logger.debug('AxiosInstance initialized:', {
      API_BASE_URL,
      TIMEOUT: API_TIMEOUT,
    }, 'AxiosInstance');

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

logger.debug('Axios instance created:', {
  baseURL: axiosInstance.defaults.baseURL,
  timeout: axiosInstance.defaults.timeout,
}, 'AxiosInstance');

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    logger.debug('Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      fullURL: `${config.baseURL}${config.url}`,
    }, 'AxiosInstance');

    try {
      const token = await getAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
        logger.debug('Authorization header added', undefined, 'AxiosInstance');
      } else {
        logger.debug('No token available', undefined, 'AxiosInstance');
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
    logger.debug('Response Success:', {
      status: response.status,
      url: response.config.url,
      method: response.config.method?.toUpperCase(),
    }, 'AxiosInstance');

    // Validate API response format
    try {
      if (response.data) {
        ApiValidator.validateResponse(response.data);
      }
    } catch (validationError) {
      logger.warn('API Response validation failed:', validationError, 'AxiosInstance');
      // Don't block the request, just log the warning
    }
    return response;
  },
       async (error) => {
       const appError = handleError(error);
       logError(appError, 'Response Interceptor');

       logger.error('Response Error:', {
         status: error.response?.status,
         url: error.config?.url,
         method: error.config?.method?.toUpperCase(),
         message: error.message,
       }, 'AxiosInstance');

       const originalRequest = error.config;

       // Handle 401 errors and token refresh
       if (error.response?.status === 401 && !originalRequest._retry) {
         logger.debug('Attempting token refresh...', undefined, 'AxiosInstance');
         originalRequest._retry = true;

        try {
          const refreshToken = await getRefreshToken();
          if (refreshToken) {
            logger.debug('Refresh token found, attempting refresh...', undefined, 'AxiosInstance');
            const response = await axios.post(`${API_CONFIG.BASE_URL}/auth/refresh`, {
              refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;
            
            // Update stored tokens using secure storage
            await updateTokens(accessToken, newRefreshToken);

            logger.debug('Token refresh successful', undefined, 'AxiosInstance');

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return axiosInstance(originalRequest);
          } else {
            logger.debug('No refresh token found', undefined, 'AxiosInstance');
            // No refresh token, logout user
            await handleLogout();
          }
         } catch (refreshError) {
           logger.error('Token refresh failed:', refreshError, 'AxiosInstance');
           // Refresh failed, logout user
           await handleLogout();
         }
       }

       // If it's still a 401 after refresh attempt, logout
       if (error.response?.status === 401) {
         await handleLogout();
       }

       return Promise.reject(appError);
     }
);

// Re-export endpoints for backward compatibility
export { API_ENDPOINTS };

logger.debug('API Endpoints loaded:', {
  endpoints: Object.keys(API_ENDPOINTS),
}, 'AxiosInstance');

export default axiosInstance; 