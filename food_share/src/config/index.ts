import Config from 'react-native-config';

// Debug flag - set to false to disable debug logging
const DEBUG_MODE = false;

// Debug logging for configuration
if (DEBUG_MODE) {
  console.log('🔧 Config Debug Info:');
  console.log('  - Config.API_BASE_URL:', Config.API_BASE_URL);
  console.log('  - Config.API_TIMEOUT:', Config.API_TIMEOUT);
  console.log('  - Config.ENVIRONMENT:', Config.ENVIRONMENT);
}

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

if (DEBUG_MODE) {
  console.log('🔧 Environment Info:');
  console.log('  - IS_DEVELOPMENT:', IS_DEVELOPMENT);
  console.log('  - IS_STAGING:', IS_STAGING);
  console.log('  - IS_PRODUCTION:', IS_PRODUCTION);
  console.log('  - APP_CONFIG.ENVIRONMENT:', APP_CONFIG.ENVIRONMENT);
}

// API URLs for different environments
export const getApiUrl = () => {
  if (IS_DEVELOPMENT) {
    // Development: Use local IP for React Native
    return 'http://172.16.6.5:5500/api/v1';
  } else if (IS_STAGING) {
    // Staging: Use staging server
    return 'https://staging-api.foodshare.app/api/v1';
  } else {
    // Production: Use production server
    return 'https://api.foodshare.app/api/v1';
  }
};

if (DEBUG_MODE) {
  console.log('🔧 API URL:', getApiUrl());
}

// API Configuration
export const API_CONFIG = {
  BASE_URL: Config.API_BASE_URL || getApiUrl(),
  TIMEOUT: parseInt(Config.API_TIMEOUT || '10000', 10),
};

if (DEBUG_MODE) {
  console.log('🔧 Final API Config:');
  console.log('  - BASE_URL:', API_CONFIG.BASE_URL);
  console.log('  - TIMEOUT:', API_CONFIG.TIMEOUT);
}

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