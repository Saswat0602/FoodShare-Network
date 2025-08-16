// Search & Discovery Types - consolidated from services and components
import { User, Donation, Claim, FoodCategory } from './index';

export type DonationUrgency = 'low' | 'medium' | 'high';

// Core Search Query interface
export interface SearchQuery {
  q: string;
  type?: 'donations' | 'users' | 'claims';
  category?: string;
  subcategory?: string;
  status?: string;
  location?: {
    latitude: number;
    longitude: number;
    radius: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Search Filters - consolidated from different sources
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

// Generic search result interface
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

// Component-specific search suggestion interface
export interface SearchSuggestionComponent {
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
  lastSearched: string;
  category?: string;
}

// Service-specific search result item interface
export interface SearchResultItem {
  id: string;
  type: 'donation' | 'user' | 'claim';
  title: string;
  description?: string;
  category?: string;
  subcategory?: string;
  status?: string;
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    latitude?: number;
    longitude?: number;
  };
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    rating?: number;
  };
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResponse {
  results: SearchResultItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets?: {
    categories?: { [key: string]: number };
    statuses?: { [key: string]: number };
    locations?: { [key: string]: number };
  };
}

export interface SearchSuggestion {
  id: string;
  type: 'donation' | 'user';
  title: string;
  category?: string;
  subcategory?: string;
  relevance: number;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  query: SearchQuery;
  isActive: boolean;
  lastRun?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchAnalytics {
  totalSearches: number;
  uniqueSearchers: number;
  averageResultsPerSearch: number;
  topSearchedTerms: {
    term: string;
    count: number;
  }[];
  searchTrends: {
    date: string;
    searches: number;
    results: number;
  }[];
  popularCategories: {
    category: string;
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