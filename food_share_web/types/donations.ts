import { User, AddressData } from './user';

// Donation Types - Updated to match backend response exactly
export interface Donation {
  id: string;
  donorId: string;
  donor: {
    id: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName: string;
      avatar: string;
      organizationName?: string;
    };
  };
  title: string;
  description: string;
  category: BackendFoodCategory;
  subcategory?: string;
  quantity: number;
  unit: string;
  estimatedServings?: number;
  expiryDate?: string;
  bestBefore?: string;
  harvestDate?: string;
  freshness?: string;
  allergens: string[];
  dietaryInfo: string[];
  ingredients?: string;
  nutritionalInfo?: Record<string, unknown>;
  addressId: string;
  address: AddressData; // Backend returns 'address', not 'pickupAddress'
  pickupInstructions?: string;
  availableFrom: string;
  availableUntil: string;
  latitude?: number;
  longitude?: number;
  status: BackendDonationStatus;
  urgency: BackendDonationUrgency;
  isPublic: boolean;
  requiresTransport: boolean;
  requiresRefrigeration: boolean;
  specialRequirements?: string;
  isFree: boolean;
  price?: number;
  currency?: string;
  paymentMethod?: string;
  negotiable: boolean;
  targetRecipients: string[];
  priorityRecipients: string[];
  viewCount: number;
  claimCount: number;
  shareCount: number;
  matchScore?: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  expiredAt?: string;
  images: Array<{
    id: string;
    imageUrl: string;
    order: number;
  }>;
  claims: Array<{
    id: string;
    status: string;
    requestedQuantity: number;
    confirmedQuantity?: number;
    claimant: {
      id: string;
      email: string;
      profile: {
        firstName: string;
        lastName: string;
        displayName: string;
        avatar: string;
        organizationName?: string;
      };
    };
  }>;
}

// Backend Food Categories - matching the Prisma enum exactly
export type BackendFoodCategory = 
  | 'GRAINS_CEREALS'
  | 'FRUITS_VEGETABLES'
  | 'DAIRY_PRODUCTS'
  | 'MEAT_SEAFOOD'
  | 'BAKERY_ITEMS'
  | 'PREPARED_MEALS'
  | 'PACKAGED_FOODS'
  | 'BEVERAGES'
  | 'FROZEN_FOODS'
  | 'CONDIMENTS_SPICES'
  | 'OTHER';

// Frontend Food Categories - for UI display
export type FoodCategory = 
  | 'fruits'
  | 'vegetables'
  | 'dairy'
  | 'bread'
  | 'canned'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'meals'
  | 'other';

// Backend Donation Status - matching the Prisma enum exactly
export type BackendDonationStatus = 
  | 'ACTIVE'
  | 'CLAIMED'
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'CANCELLED';

// Frontend Donation Status - for UI display
export type DonationStatus = 
  | 'available'
  | 'claimed'
  | 'picked_up'
  | 'delivered'
  | 'expired'
  | 'cancelled';

// Backend Donation Urgency - matching the Prisma enum exactly
export type BackendDonationUrgency = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'URGENT';

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

// Filter Types
export interface DonationFilters {
  // Cursor-based pagination
  cursor?: string;
  limit?: number;
  
  // Legacy pagination
  page?: number;
  
  // Basic filters
  status?: string;
  category?: string | string[];
  subcategory?: string;
  urgency?: string | string[];
  isFree?: boolean;
  maxPrice?: number;
  minPrice?: number;
  minQuantity?: number;
  maxDistance?: number;
  search?: string;
  
  // Location filters
  latitude?: number;
  longitude?: number;
  radius?: number;
  
  // Advanced filters
  expiryStatus?: 'expired' | 'not_expired' | 'expiring_soon';
  expiryHours?: number;
  targetRecipients?: string[];
  dietaryInfo?: string[];
  excludeAllergens?: string[];
  excludeClaimed?: boolean; // Exclude donations already claimed by current user
  
  // Sorting
  sortBy?: 'createdAt' | 'publishedAt' | 'expiryDate' | 'urgency' | 'distance';
  sortOrder?: 'asc' | 'desc';
}

// Donation Creation and Update Types
export interface CreateDonationData {
  title: string;
  description?: string;
  category: BackendFoodCategory;
  subcategory?: string;
  quantity: number;
  unit: string;
  estimatedServings?: number;
  expiryDate?: string;
  bestBefore?: string;
  harvestDate?: string;
  freshness?: string;
  allergens?: string[];
  dietaryInfo?: string[];
  ingredients?: string;
  nutritionalInfo?: Record<string, unknown>;
  addressId: string;
  pickupInstructions?: string;
  availableFrom: string;
  availableUntil: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  isPublic?: boolean;
  requiresTransport?: boolean;
  requiresRefrigeration?: boolean;
  specialRequirements?: string;
  images?: string[];
  isFree?: boolean;
  price?: number;
  currency?: string;
  paymentMethod?: string;
  negotiable?: boolean;
  targetRecipients?: string[];
  priorityRecipients?: string[];
}

export interface UpdateDonationData extends Partial<CreateDonationData> {
  id: string;
}

export interface DonationMatchingPreferences {
  userType: string;
  categories?: FoodCategory[];
  maxDistance?: number;
  urgency?: string[];
  dietaryRestrictions?: string[];
  availability?: {
    days?: string[];
    timeSlots?: string[];
  };
  priceRange?: {
    min?: number;
    max?: number;
  };
}

export interface DonationTrends {
  timeRange: string;
  trends: Array<{
    date: string;
    count: number;
    category: string;
  }>;
  summary: {
    totalDonations: number;
    averagePerDay: number;
    topCategory: string;
    growthRate: number;
  };
}

// API Response Types
export interface DonationsResponse {
  donations: Donation[];
  pagination: {
    // Cursor-based pagination
    cursor?: string;
    hasNextPage?: boolean;
    limit?: number;
    
    // Legacy pagination
    page?: number;
    total?: number;
    totalPages?: number;
  };
  filters?: DonationFilters;
}

export interface DonationResponse {
  donation: Donation;
}

export interface DonationStats {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalClaims: number;
  averageRating: number;
  totalImpact: {
    peopleFed: number;
    carbonSaved: number;
    moneySaved: number;
  };
} 