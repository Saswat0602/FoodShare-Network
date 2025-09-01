// Admin Settings Types

export interface AdminSettings {
  siteName: string;
  siteDescription: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  emailNotifications: boolean;
  maxUploadSize: number;
  allowedFileTypes: string[];
  socialFeatures: boolean;
  gamificationEnabled: boolean;
  notificationSettings: {
    emailEnabled: boolean;
    pushEnabled: boolean;
    smsEnabled: boolean;
    digestFrequency: 'daily' | 'weekly' | 'monthly';
  };
  securitySettings: {
    passwordMinLength: number;
    requireEmailVerification: boolean;
    sessionTimeout: number;
    maxLoginAttempts: number;
    twoFactorEnabled: boolean;
  };
  featureFlags: {
    betaFeatures: boolean;
    advancedAnalytics: boolean;
    realTimeNotifications: boolean;
    geoLocation: boolean;
  };
  apiSettings: {
    rateLimit: number;
    rateLimitWindow: number;
    cacheTTL: number;
    enableCors: boolean;
    corsOrigins: string[];
  };
}

export interface SettingsUpdate {
  category: 'site' | 'notification' | 'security' | 'features' | 'api';
  settings: Partial<AdminSettings>;
}

export interface SettingsValidation {
  field: string;
  isValid: boolean;
  message?: string;
}

export interface SettingsBackup {
  id: string;
  settings: AdminSettings;
  createdAt: string;
  createdBy: string;
  description?: string;
}

export interface MaintenanceMode {
  enabled: boolean;
  message: string;
  allowedRoles: string[];
  scheduledStart?: string;
  scheduledEnd?: string;
  bypassKey?: string;
}
