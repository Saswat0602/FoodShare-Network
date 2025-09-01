import { User } from './user';

// Authentication Types
export type UserRole = 'DONOR' | 'RECIPIENT' | 'BOTH' | 'VOLUNTEER' | 'ADMIN';

// Frontend role types for UI
export type FrontendRole = 'donor' | 'recipient' | 'both' | 'volunteer';

// Role mapping functions
export const mapBackendToFrontendRole = (backendRole: UserRole): FrontendRole => {
  switch (backendRole) {
    case 'DONOR': return 'donor';
    case 'RECIPIENT': return 'recipient';
    case 'BOTH': return 'both';
    case 'VOLUNTEER': return 'volunteer';
    case 'ADMIN': return 'donor'; // Default to donor for admin in frontend
    default: return 'donor'; // Fallback
  }
};

export const mapFrontendToBackendRole = (frontendRole: FrontendRole): UserRole => {
  switch (frontendRole) {
    case 'donor': return 'DONOR';
    case 'recipient': return 'RECIPIENT';
    case 'both': return 'BOTH';
    case 'volunteer': return 'VOLUNTEER';
    default: return 'DONOR'; // Fallback
  }
};

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  role: UserRole;
  userType: 'INDIVIDUAL' | 'RESTAURANT' | 'HOTEL' | 'GROCERY_STORE' | 'FOOD_MANUFACTURER' | 'CATERING_SERVICE' | 'CHARITY_ORGANIZATION' | 'NGO' | 'COMMUNITY_CENTER' | 'FOOD_BANK' | 'SOCIAL_WORKER' | 'VOLUNTEER_ORGANIZATION' | 'RELIGIOUS_ORGANIZATION' | 'SCHOOL_UNIVERSITY' | 'HOSPITAL_CLINIC' | 'CORPORATE_OFFICE';
  profile: {
    firstName: string;
    lastName: string;
    displayName?: string;
    bio?: string;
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
    isPublic?: boolean;
    showEmail?: boolean;
    showPhone?: boolean;
    showAddress?: boolean;
  };
  address: {
    type: string;
    label?: string;
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number;
    longitude: number;
    landmark?: string;
    instructions?: string;
    isDefault?: boolean;
  };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  isNewUser?: boolean;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

export interface VerifyOTPData {
  email: string;
  otp: string;
}

export interface GoogleLoginData {
  idToken: string;
  accessToken?: string;
  deviceInfo?: {
    deviceId?: string;
    platform?: string;
    version?: string;
  };
}

export interface RefreshTokenData {
  refreshToken: string;
}

// Redux State Types
export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
} 