import { User } from './user';

// Address type for donations
export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;
}

// Donation Types
export interface Donation {
  id: string;
  donorId: string;
  donor: User;
  title: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  expiryDate: string;
  allergens: string[];
  photos: string[];
  image?: string;
  images?: string[];
  pickupAddress: Address;
  location?: Address;
  availableTimeSlots: TimeSlot[];
  specialInstructions?: string;
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
  claimedBy?: string;
  claimedAt?: string;
}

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

export type DonationStatus = 
  | 'available'
  | 'claimed'
  | 'picked_up'
  | 'delivered'
  | 'expired'
  | 'cancelled';

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

// Filter Types
export interface DonationFilters {
  search?: string;
  categories?: FoodCategory[];
  distance?: number;
  expiryTime?: 'today' | 'tomorrow' | 'week';
  donorRating?: number;
  sortBy?: 'nearest' | 'latest' | 'expiring_soon';
  status?: string;
  page?: number;
  limit?: number;
}

// Donation Creation and Update Types
export interface CreateDonationData {
  title: string;
  description?: string;
  category: FoodCategory;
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
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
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