// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Location Types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Camera Types
export interface CameraConfig {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  includeBase64: boolean;
  saveToPhotos: boolean;
}

// Network Types
export interface NetworkInfo {
  isConnected: boolean;
  type: 'wifi' | 'cellular' | 'none';
  strength?: number;
}

// Analytics Types
export interface AnalyticsEvent {
  name: string;
  properties?: { [key: string]: any };
  timestamp: string;
}

export interface UserMetrics {
  totalDonations: number;
  totalPickups: number;
  totalImpact: number; // in kg of food saved
  averageRating: number;
  completionRate: number;
  activeStreak: number;
} 