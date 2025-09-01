// API Configuration for web
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5500/api/v1',
  TIMEOUT: 30000,
  WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5500',
  VERSION: '1.0.0',
};

// Environment configuration
export const ENV_CONFIG = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
};

// Auth configuration
export const AUTH_CONFIG = {
  TOKEN_STORAGE_KEY: 'accessToken',
  REFRESH_TOKEN_STORAGE_KEY: 'refreshToken',
  USER_STORAGE_KEY: 'user',
  TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000, // 5 minutes buffer
};

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_ANALYTICS: true,
  ENABLE_SOCIAL_FEATURES: true,
  ENABLE_REAL_TIME: true,
  ENABLE_PUSH_NOTIFICATIONS: false, // Disabled for web
};

export default {
  API_CONFIG,
  ENV_CONFIG,
  AUTH_CONFIG,
  FEATURE_FLAGS,
};
