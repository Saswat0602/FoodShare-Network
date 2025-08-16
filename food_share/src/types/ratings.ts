// Rating Types - consolidated from services and components
import { User, Donation, Claim } from './index';

export type RatingType = 
  | 'DONATION_QUALITY'
  | 'PICKUP_SERVICE'
  | 'OVERALL_EXPERIENCE'
  | 'VOLUNTEER_PERFORMANCE';

// Core Rating interface - consolidated from different sources
export interface Rating {
  id: string;
  fromUserId: string;
  fromUser?: User; // Optional for service usage
  toUserId: string;
  toUser?: User; // Optional for service usage
  donationId?: string;
  donation?: Donation; // Optional for service usage
  claimId?: string;
  claim?: Claim; // Optional for service usage
  type?: RatingType; // Optional for service usage
  score?: number; // Alias for rating, optional for service usage
  rating?: number; // Service uses 'rating' instead of 'score'
  review?: string;
  criteria?: Record<string, number>; // { punctuality: 5, quality: 4, communication: 5 }
  isPublic?: boolean; // Optional for service usage
  isAnonymous?: boolean; // Service uses 'isAnonymous'
  isFlagged?: boolean; // Optional for service usage
  isVerified?: boolean; // Service uses 'isVerified'
  moderatedBy?: string;
  moderatedAt?: string;
  moderationReason?: string; // Service specific
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingDto {
  toUserId: string;
  donationId?: string;
  claimId?: string;
  type: RatingType;
  score: number;
  review?: string;
  criteria?: Record<string, number>;
}

export interface UpdateRatingDto {
  score?: number;
  review?: string;
  criteria?: Record<string, number>;
}

export interface RatingFilters {
  fromUserId?: string;
  toUserId?: string;
  donationId?: string;
  claimId?: string;
  rating?: number;
  isVerified?: boolean;
  page?: number;
  limit?: number;
  type?: RatingType;
  received?: boolean; // true for received ratings, false for given ratings
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface RatingStats {
  totalRatings: number;
  averageRating: number;
  byType: Record<string, { count: number; average: number }>;
  distribution: Record<number, number>; // score -> count
}

export interface RatingResponse {
  ratings: Rating[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TopRatedUser {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    displayName?: string;
    avatar?: string;
    averageRating: number;
    totalRatings: number;
  };
}

export interface RatingCriteria {
  punctuality?: number;
  quality?: number;
  communication?: number;
  professionalism?: number;
  helpfulness?: number;
  [key: string]: number | undefined;
}

// Service-specific interfaces
export interface RatingsResponse {
  ratings: Rating[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateRatingData {
  toUserId: string;
  donationId?: string;
  claimId?: string;
  rating: number;
  review: string;
  isAnonymous?: boolean;
}

export interface UpdateRatingData {
  rating?: number;
  review?: string;
  isAnonymous?: boolean;
}

export interface TopUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatar?: string;
  averageRating: number;
  totalRatings: number;
} 