import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../config';
import { API_ENDPOINTS } from '../config/endpoints';
import { ApiValidator } from '../utils/apiValidator';
import { getStoredAccessToken, getStoredRefreshToken, updateStoredTokens, clearAuthData } from '../utils/authPersistence';
import { handleError, logError, AppError } from '../utils/errorHandler';
import { handleLogout } from '../utils/logoutHandler';

// Debug flag - set to false to disable debug logging
const DEBUG_MODE = false;

// API Configuration
const API_BASE_URL = API_CONFIG.BASE_URL;

if (DEBUG_MODE) {
  console.log('🚀 AxiosInstance Debug:');
  console.log('  - API_BASE_URL:', API_BASE_URL);
  console.log('  - API_CONFIG:', API_CONFIG);
}

// Create axios instance with interceptors
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (DEBUG_MODE) {
  console.log('🚀 Axios instance created with config:', {
    baseURL: API_BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
  });
}

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (DEBUG_MODE) {
      console.log('📤 Request Interceptor:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        headers: config.headers,
        data: config.data,
      });
    }

    try {
      const token = await getStoredAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
        if (DEBUG_MODE) {
          console.log('🔑 Token added to request:', token.substring(0, 20) + '...');
        }
      } else {
        if (DEBUG_MODE) {
          console.log('🔑 No token found or no headers');
        }
      }
    } catch (error) {
      console.error('❌ Error getting token:', error);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and validate responses
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    if (DEBUG_MODE) {
      console.log('📥 Response Interceptor Success:', {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        method: response.config.method?.toUpperCase(),
        data: response.data,
        headers: response.headers,
      });
    }

    // Validate API response format
    try {
      if (response.data) {
        ApiValidator.validateResponse(response.data);
      }
    } catch (validationError) {
      console.warn('⚠️ API Response validation failed:', validationError);
      // Don't block the request, just log the warning
    }
    return response;
  },
       async (error) => {
       const appError = handleError(error);
       logError(appError, 'Response Interceptor');

       if (DEBUG_MODE) {
         console.error('❌ Response Interceptor Error:', {
           status: error.response?.status,
           statusText: error.response?.statusText,
           url: error.config?.url,
           method: error.config?.method?.toUpperCase(),
           data: error.response?.data,
           message: error.message,
           code: error.code,
           config: {
             baseURL: error.config?.baseURL,
             timeout: error.config?.timeout,
             headers: error.config?.headers,
           },
         });
       }

       const originalRequest = error.config;

       // Handle 401 errors and token refresh
       if (error.response?.status === 401 && !originalRequest._retry) {
         if (DEBUG_MODE) {
           console.log('🔄 Attempting token refresh...');
         }
         originalRequest._retry = true;

         try {
           const refreshToken = await getStoredRefreshToken();
           if (refreshToken) {
             if (DEBUG_MODE) {
               console.log('🔄 Refresh token found, attempting refresh...');
             }
             const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
               refreshToken,
             });

             const { accessToken, refreshToken: newRefreshToken } = response.data;
             
             // Update stored tokens using persistence utility
             await updateStoredTokens(accessToken, newRefreshToken);

             if (DEBUG_MODE) {
               console.log('✅ Token refresh successful');
             }

             // Retry original request with new token
             originalRequest.headers.Authorization = `Bearer ${accessToken}`;
             return axiosInstance(originalRequest);
           } else {
             if (DEBUG_MODE) {
               console.log('❌ No refresh token found');
             }
             // No refresh token, logout user
             await handleLogout();
           }
         } catch (refreshError) {
           console.error('❌ Token refresh failed:', refreshError);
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

if (DEBUG_MODE) {
  console.log('🚀 API Endpoints loaded:', Object.keys(API_ENDPOINTS));
}

export default axiosInstance; 