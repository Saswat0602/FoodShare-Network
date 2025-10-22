import { User } from './user';

export interface Address {
  id: string;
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
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Donation {
  id: string;
  donorId: string;
  title: string;
  description: string;
  quantity: number;
  unit: string;
  category: string;
  subcategory?: string;
  status: string;
  urgency?: string;
  expiryDate?: string;
  allergens: string[];
  dietaryInfo: string[];
  pickupInstructions?: string;
  isFree: boolean;
  price?: number;
  currency: string;
  photos?: string[];
  images?: Array<{ id: string; url: string; order: number }>;
  pickupAddress?: Address;
  address?: Address;
  addressId?: string;
  pickupDate?: string;
  pickupTime?: string;
  location?: string;
  availableTimeSlots?: string[];
  donor: User | {
    id: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      displayName?: string;
      organizationName?: string;
      avatar?: string;
    };
  };
  claims?: Array<{
    id: string;
    status: string;
    claimant: User;
    requestedQuantity: number;
    confirmedQuantity?: number;
    createdAt: string;
  }>;
  distance?: number;
  viewCount?: number;
  claimCount?: number;
  shareCount?: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDonationData {
  title: string;
  description: string;
  quantity: number;
  unit: string;
  category: string;
  subcategory?: string;
  expiryDate?: string;
  allergens: string[];
  dietaryInfo: string[];
  pickupInstructions: string;
  isFree: boolean;
  price?: number;
  currency: string;
  pickupDate?: string;
  pickupTime?: string;
  location?: string;
  availableFrom: string; // Required by API
  availableUntil: string; // Required by API
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; // Required by API
  addressId?: string; // Required by API
}

export interface DonationStats {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalValue: number;
  averageRating: number;
  totalRecipients: number;
}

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
  
  // Sorting
  sortBy?: 'createdAt' | 'publishedAt' | 'expiryDate' | 'urgency' | 'distance';
  sortOrder?: 'asc' | 'desc';
}

export interface DonationResponse {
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

export interface UpdateDonationData {
  title?: string;
  description?: string;
  quantity?: number;
  unit?: string;
  category?: string;
  subcategory?: string;
  expiryDate?: string;
  allergens?: string[];
  dietaryInfo?: string[];
  pickupInstructions?: string;
  isFree?: boolean;
  price?: number;
  currency?: string;
  pickupDate?: string;
  pickupTime?: string;
  location?: string;
  availableFrom?: string;
  availableUntil?: string;
  urgency?: string;
}

export interface DonationTrends {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalValue: number;
  averageRating: number;
  totalRecipients: number;
  trends: Array<{
    date: string;
    donations: number;
    value: number;
  }>;
}

export interface FoodCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  subcategories?: string[];
  isActive: boolean;
} 