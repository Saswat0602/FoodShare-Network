import Config from 'react-native-config';
import { logger } from '../utils/logger';

// App Configuration
export const APP_CONFIG = {
  NAME: Config.APP_NAME || 'FoodShare Network',
  VERSION: Config.APP_VERSION || '1.0.0',
  ENVIRONMENT: Config.ENVIRONMENT || 'development',
};

// Development vs Production
export const IS_DEVELOPMENT = APP_CONFIG.ENVIRONMENT === 'development';
export const IS_STAGING = APP_CONFIG.ENVIRONMENT === 'staging';
export const IS_PRODUCTION = APP_CONFIG.ENVIRONMENT === 'production';

// API URL from environment variable
export const getApiUrl = () => {
  const apiUrl = Config.API_BASE_URL;
  
  // Provide fallback for development
  if (!apiUrl) {
    if (IS_DEVELOPMENT) {
      logger.warn('API_BASE_URL not found in environment, using fallback', 'Config');
      return 'http://172.16.6.5:5500/api/v1';
    }
    throw new Error('API_BASE_URL is not defined in environment variables');
  }
  
  // Ensure HTTPS in production
  if (IS_PRODUCTION && !apiUrl.startsWith('https://')) {
    throw new Error('API_BASE_URL must use HTTPS in production environment');
  }
  
  return apiUrl;
};

// API Configuration - Lazy loaded to avoid immediate execution
export const getApiConfig = () => {
  const apiUrl = getApiUrl();
  
  return {
    BASE_URL: apiUrl,
    TIMEOUT: parseInt(Config.API_TIMEOUT || '10000', 10),
  };
};

// Initialize API config lazily
let _apiConfig: ReturnType<typeof getApiConfig> | null = null;
export const API_CONFIG = {
  get BASE_URL() {
    if (!_apiConfig) _apiConfig = getApiConfig();
    return _apiConfig.BASE_URL;
  },
  get TIMEOUT() {
    if (!_apiConfig) _apiConfig = getApiConfig();
    return _apiConfig.TIMEOUT;
  }
};

// Authentication Configuration
export const AUTH_CONFIG = {
  JWT_SECRET: Config.JWT_SECRET || 'dev-jwt-secret-key',
  REFRESH_TOKEN_EXPIRES_IN: Config.REFRESH_TOKEN_EXPIRES_IN || '7d',
};

// Google OAuth Configuration
export const GOOGLE_CONFIG = {
  WEB_CLIENT_ID: Config.GOOGLE_WEB_CLIENT_ID || Config.GOOGLE_CLIENT_ID || '',
  IOS_CLIENT_ID: Config.GOOGLE_IOS_CLIENT_ID || '',
  ANDROID_CLIENT_ID: Config.GOOGLE_ANDROID_CLIENT_ID || '',
  CLIENT_SECRET: Config.GOOGLE_CLIENT_SECRET || '',
  CALLBACK_URL: Config.GOOGLE_CALLBACK_URL || '',
  SCOPES: ['openid', 'profile', 'email'],
  OFFLINE_ACCESS: true,
};

// AWS Configuration
export const AWS_CONFIG = {
  ACCESS_KEY_ID: Config.AWS_ACCESS_KEY_ID || '',
  SECRET_ACCESS_KEY: Config.AWS_SECRET_ACCESS_KEY || '',
  S3_BUCKET: Config.AWS_S3_BUCKET || '',
  REGION: Config.AWS_REGION || 'us-west-2',
  CLOUDFRONT_URL: Config.AWS_CLOUDFRONT_URL || '',
};

// Email Configuration
export const EMAIL_CONFIG = {
  SERVICE: Config.EMAIL_SERVICE || 'sendgrid',
  SENDGRID_API_KEY: Config.SENDGRID_API_KEY || '',
  FROM: Config.EMAIL_FROM || 'noreply@foodshare.app',
};

// Firebase Configuration
export const FIREBASE_CONFIG = {
  PROJECT_ID: Config.FIREBASE_PROJECT_ID || '',
  PRIVATE_KEY: Config.FIREBASE_PRIVATE_KEY || '',
  CLIENT_EMAIL: Config.FIREBASE_CLIENT_EMAIL || '',
};

// File Upload Configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: parseInt(Config.MAX_FILE_SIZE || '10485760', 10),
  ALLOWED_IMAGE_TYPES: Config.ALLOWED_IMAGE_TYPES?.split(',') || [
    'image/jpeg',
    'image/png',
    'image/webp',
  ],
};

// Default export with all configurations
export default {
  API: API_CONFIG,
  AUTH: AUTH_CONFIG,
  GOOGLE: GOOGLE_CONFIG,
  AWS: AWS_CONFIG,
  EMAIL: EMAIL_CONFIG,
  FIREBASE: FIREBASE_CONFIG,
  UPLOAD: UPLOAD_CONFIG,
  APP: APP_CONFIG,
  IS_DEVELOPMENT,
  IS_STAGING,
  IS_PRODUCTION,
  getApiUrl,
}; 