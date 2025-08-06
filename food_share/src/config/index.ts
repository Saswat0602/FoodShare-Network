import Config from 'react-native-config';

// API Configuration
export const API_CONFIG = {
  BASE_URL: Config.API_BASE_URL || 'http://localhost:5500/api/v1',
  TIMEOUT: parseInt(Config.API_TIMEOUT || '10000', 10),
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

// App Configuration
export const APP_CONFIG = {
  NAME: Config.APP_NAME || 'FoodShare Network',
  VERSION: Config.APP_VERSION || '1.0.0',
  ENVIRONMENT: Config.ENVIRONMENT || 'development',
};

// Development vs Production
export const IS_DEVELOPMENT = APP_CONFIG.ENVIRONMENT === 'development';
export const IS_PRODUCTION = APP_CONFIG.ENVIRONMENT === 'production';

// API URLs for different environments
export const getApiUrl = () => {
  if (IS_DEVELOPMENT) {
    return 'http://localhost:5500/api/v1';
  }
  return 'https://your-production-api.com/api/v1';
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
  IS_PRODUCTION,
  getApiUrl,
}; 