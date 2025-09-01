// Search & Discovery Types
import { User, Donation, Claim, FoodCategory } from './index';

export type DonationUrgency = 'low' | 'medium' | 'high';

export interface SearchFilters {
  query?: string;
  category?: FoodCategory[];
  urgency?: DonationUrgency[];
  latitude?: number;
  longitude?: number;
  radius?: number;
  page?: number;
  limit?: number;
  sortBy?: 'distance' | 'latest' | 'expiring_soon' | 'rating';
  sortOrder?: 'asc' | 'desc';
  minQuantity?: number;
  maxQuantity?: number;
  requiresTransport?: boolean;
  requiresRefrigeration?: boolean;
  dietaryInfo?: string[];
  allergens?: string[];
  availableFrom?: string;
  availableUntil?: string;
}

export interface UserSearchFilters {
  query?: string;
  role?: string;
  userType?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  page?: number;
  limit?: number;
  isVerified?: boolean;
  minRating?: number;
}

export interface ClaimSearchFilters {
  status?: string;
  claimantId?: string;
  donorId?: string;
  page?: number;
  limit?: number;
}

export interface SearchResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DonationSearchResult extends SearchResult<Donation> {
  data: (Donation & {
    distance?: number;
    donor_email?: string;
    donor_first_name?: string;
    donor_last_name?: string;
    donor_display_name?: string;
    donor_avatar?: string;
    donor_organization?: string;
    donor_rating?: number;
    donor_total_ratings?: number;
  })[];
}

export interface UserSearchResult extends SearchResult<User> {
  data: (User & {
    distance?: number;
  })[];
}

export interface ClaimSearchResult extends SearchResult<Claim> {
  data: Claim[];
}

export interface SearchSuggestion {
  title?: string;
  category?: string;
  subcategory?: string;
  first_name?: string;
  last_name?: string;
  display_name?: string;
  organization_name?: string;
}

export interface PopularSearch {
  term: string;
  count: number;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  searchQuery: SearchFilters;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SearchAnalytics {
  totalSearches: number;
  uniqueUsers: number;
  averageResultsPerSearch: number;
  mostSearchedTerms: PopularSearch[];
  searchTrends: {
    date: string;
    searches: number;
  }[];
}

export interface SearchHistory {
  id: string;
  query: string;
  filters: SearchFilters;
  timestamp: string;
  resultCount: number;
}

export interface SearchCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface SearchFilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface LocationSearch {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
  country: string;
} 