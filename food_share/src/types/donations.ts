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
  title: string;
  description: string;
  quantity: number;
  unit: string;
  category: string;
  subcategory?: string;
  status: string;
  expiryDate?: string;
  allergens: string[];
  dietaryInfo: string[];
  pickupInstructions: string;
  isFree: boolean;
  price?: number;
  currency: string;
  photos?: string[];
  pickupAddress?: Address;
  pickupDate?: string;
  pickupTime?: string;
  location?: string;
  availableTimeSlots?: string[];
  donor: User;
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
  status?: string;
  category?: string;
  subcategory?: string;
  isFree?: boolean;
  maxPrice?: number;
  minQuantity?: number;
  maxDistance?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DonationResponse {
  donations: Donation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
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