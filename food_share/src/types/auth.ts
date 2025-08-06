// Authentication Types
export type UserRole = 'donor' | 'recipient' | 'organization' | 'charity' | 'volunteer';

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
  role: UserRole;
  profilePhoto?: string;
  address: Address;
  organizationName?: string;
  verificationDocuments?: string[];
  preferences: UserPreferences;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  profilePhoto?: string;
  address: Address;
  organizationName?: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  bio?: string;
  preferences?: UserPreferences;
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