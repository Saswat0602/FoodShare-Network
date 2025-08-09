import { User, Address } from './auth';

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