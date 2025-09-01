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
  details?: Record<string, unknown>;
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
  properties?: { [key: string]: string | number | boolean };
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

// Activity Types
export interface Activity {
  id: string;
  type: 'donation' | 'claim' | 'pickup' | 'delivery' | 'rating' | 'achievement';
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'in_progress' | 'pending' | 'cancelled';
  location?: string;
  user?: string;
}

// Claim Types
export interface Claim {
  id: string;
  donationTitle: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  donation?: {
    id: string;
    title: string;
    description: string;
    image?: string;
  };
  donor?: {
    id: string;
    name: string;
    rating?: number;
  };
  pickupAddress?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode?: string;
  };
}

// Pickup Types
export interface Pickup {
  id: string;
  scheduledDate: string;
  scheduledTime: string;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  donation: {
    id: string;
    title: string;
    description?: string;
    image?: string;
  };
  donor?: {
    id: string;
    name: string;
    rating?: number;
  };
  recipient?: {
    id: string;
    name: string;
  };
  pickupAddress: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
}

// Rating Types
export interface Rating {
  id: string;
  rating: number;
  comment: string;
  type: 'donor_to_recipient' | 'recipient_to_donor';
  createdAt: string;
  donationTitle: string;
  isVerified?: boolean;
  aspects?: Record<string, number>;
  rater?: {
    id: string;
    name: string;
  };
  ratee?: {
    id: string;
    name: string;
  };
}

// Schedule Types
export interface Schedule {
  id: string;
  type: 'pickup' | 'delivery' | 'donation';
  title: string;
  dateTime: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  location?: {
    address: string;
  };
}

// Donation Types
export interface Donation {
  id: string;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  category: string;
  status: 'available' | 'claimed' | 'expired';
  createdAt: string;
  expiryDate: string;
  image?: string;
  distance?: number;
  donor?: {
    id: string;
    name: string;
    rating?: number;
  };
  pickupAddress?: {
    street: string;
    city: string;
    state: string;
    country: string;
  };
}

// Filter Types
export interface SearchFilters {
  search?: string;
  category?: string;
  status?: string;
  type?: string;
  minRating?: number;
  maxDistance?: number;
  sortBy?: string;
}

// User Profile Types
export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  organizationName?: string;
  organizationLicense?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
} 