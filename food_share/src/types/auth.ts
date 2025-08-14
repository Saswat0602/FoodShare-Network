// Authentication Types
export type UserRole = 'DONOR' | 'RECIPIENT' | 'BOTH' | 'VOLUNTEER' | 'ADMIN';

// Frontend role types for UI
export type FrontendRole = 'donor' | 'recipient' | 'both' | 'volunteer';

// Role mapping utilities
export const mapBackendToFrontendRole = (backendRole: UserRole): FrontendRole => {
  switch (backendRole) {
    case 'DONOR':
      return 'donor';
    case 'RECIPIENT':
      return 'recipient';
    case 'BOTH':
      return 'both';
    case 'VOLUNTEER':
      return 'volunteer';
    case 'ADMIN':
      return 'donor'; // Default to donor for admin in frontend
    default:
      return 'donor';
  }
};

export const mapFrontendToBackendRole = (frontendRole: FrontendRole): UserRole => {
  switch (frontendRole) {
    case 'donor':
      return 'DONOR';
    case 'recipient':
      return 'RECIPIENT';
    case 'both':
      return 'BOTH';
    case 'volunteer':
      return 'VOLUNTEER';
    default:
      return 'DONOR';
  }
};

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: FrontendRole; // Use frontend role for registration
  profilePhoto?: string;
  address: Address;
  organizationName?: string;
  verificationDocuments?: string[];
  preferences: UserPreferences;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole; // Backend role
  fullName?: string;
  profilePhoto?: string;
  profile?: UserProfile;
  address?: Address;
  organizationName?: string;
  rating?: number;
  reviewCount?: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  bio?: string;
  preferences?: UserPreferences;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  avatar?: string;
  bio?: string;
  story?: string;
  organizationName?: string;
  organizationLicense?: string;
  taxId?: string;
  website?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  serviceRadius?: number;
  specializations?: string[];
  canReceiveDonations?: boolean;
  canMakeDonations?: boolean;
  canVolunteer?: boolean;
  preferredDonationTypes?: string[];
  maxPickupDistance?: number;
  vehicleType?: string;
  availabilitySchedule?: any;
  totalDonations?: number;
  totalClaims?: number;
  totalVolunteerHours?: number;
  impactScore?: number;
  averageRating?: number;
  totalRatings?: number;
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  profileTheme?: string;
  profileLayout?: string;
  socialLinks?: any;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface UserPreferences {
  notifications: NotificationPreferences;
  serviceRadius: number;
  foodCategories: string[];
}

export interface NotificationPreferences {
  push: boolean;
  email: boolean;
  sms: boolean;
  newDonations: boolean;
  pickupUpdates: boolean;
  ratings: boolean;
  verificationApproved: boolean;
  verificationRejected: boolean;
} 