declare module 'react-native-config' {
  export interface NativeConfig {
    // App Configuration
    APP_NAME?: string;
    APP_VERSION?: string;
    ENVIRONMENT?: string;

    // API Configuration
    API_BASE_URL?: string;
    API_TIMEOUT?: string;

    // Google OAuth Configuration
    GOOGLE_CLIENT_ID?: string;
    GOOGLE_WEB_CLIENT_ID?: string;
    GOOGLE_IOS_CLIENT_ID?: string;
    GOOGLE_ANDROID_CLIENT_ID?: string;

    // JWT Configuration
    JWT_SECRET?: string;
    REFRESH_TOKEN_EXPIRES_IN?: string;

    // AWS Configuration
    AWS_ACCESS_KEY_ID?: string;
    AWS_SECRET_ACCESS_KEY?: string;
    AWS_S3_BUCKET?: string;
    AWS_REGION?: string;
    AWS_CLOUDFRONT_URL?: string;

    // Email Configuration
    EMAIL_SERVICE?: string;
    SENDGRID_API_KEY?: string;
    EMAIL_FROM?: string;

    // Firebase Configuration
    FIREBASE_PROJECT_ID?: string;
    FIREBASE_PRIVATE_KEY?: string;
    FIREBASE_CLIENT_EMAIL?: string;

    // File Upload Configuration
    MAX_FILE_SIZE?: string;
    ALLOWED_IMAGE_TYPES?: string;

    [name: string]: string | undefined;
  }

  export const Config: NativeConfig;
  export default Config;
}