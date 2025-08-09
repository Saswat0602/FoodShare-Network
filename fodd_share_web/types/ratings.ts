// Rating Types
import { User, Donation, Claim } from './index';

export type RatingType = 
  | 'DONATION_QUALITY'
  | 'PICKUP_SERVICE'
  | 'OVERALL_EXPERIENCE'
  | 'VOLUNTEER_PERFORMANCE';

export interface Rating {
  id: string;
  fromUserId: string;
  fromUser: User;
  toUserId: string;
  toUser: User;
  userId?: string; // for filtering - can be fromUserId or toUserId
  rater?: User;
  ratee?: User;
  donationId?: string;
  donation?: Donation;
  donationTitle?: string;
  claimId?: string;
  claim?: Claim;
  type: RatingType | 'recipient_to_donor';
  score: number; // 1-5 scale
  rating?: number; // alias for score
  review?: string;
  comment?: string; // alias for review
  criteria?: Record<string, number>; // { punctuality: 5, quality: 4, communication: 5 }
  aspects?: Record<string, number>; // alias for criteria
  isPublic: boolean;
  isFlagged: boolean;
  isVerified?: boolean;
  moderatedBy?: string;
  moderatedAt?: string;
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
  page?: number;
  limit?: number;
  type?: RatingType | string;
  received?: boolean; // true for received ratings, false for given ratings
  search?: string;
  category?: string;
  sortBy?: string;
  rating?: number; // minimum rating filter
  userId?: string;
  donationId?: string;
  dateFrom?: string;
  dateTo?: string;
  dateRange?: {
    from?: string;
    to?: string;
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