// Authentication Types
export type UserRole = 'donor' | 'recipient' | 'organization' | 'charity' | 'volunteer' | 'admin';

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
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
  name?: string;
  phone?: string;
  role: UserRole;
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
  availabilitySchedule?: AvailabilitySchedule;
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
  socialLinks?: SocialLinks;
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
  notifications: UserNotificationPreferences;
  serviceRadius: number;
  foodCategories: string[];
}

export interface UserNotificationPreferences {
  push: boolean;
  email: boolean;
  sms: boolean;
  newDonations: boolean;
  pickupUpdates: boolean;
  ratings: boolean;
  verificationApproved: boolean;
  verificationRejected: boolean;
}

export interface MonthlyStats {
  month: string;
  donations: number;
  claims: number;
  volunteerHours: number;
  carbonSaved: number;
  moneySaved: number;
  peopleHelped: number;
}

export interface AvailabilitySchedule {
  monday?: { start: string; end: string; available: boolean };
  tuesday?: { start: string; end: string; available: boolean };
  wednesday?: { start: string; end: string; available: boolean };
  thursday?: { start: string; end: string; available: boolean };
  friday?: { start: string; end: string; available: boolean };
  saturday?: { start: string; end: string; available: boolean };
  sunday?: { start: string; end: string; available: boolean };
}

export interface SocialLinks {
  facebook?: string;
  twitter?: string;
  instagram?: string;
  linkedin?: string;
  website?: string;
  blog?: string;
}

export interface AddressData {
  type?: string;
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
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
} 