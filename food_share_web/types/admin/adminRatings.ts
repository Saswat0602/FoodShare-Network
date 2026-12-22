// Admin Ratings Management Types

export interface AdminRating {
  id: string;
  type: string;
  score: number;
  comment?: string;
  fromUser: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    averageRating?: number;
    totalRatings?: number;
  };
  toUser: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    averageRating?: number;
    totalRatings?: number;
  };
  createdAt: string;
  isFlagged: boolean;
  flagReason?: string;
  relatedDonationId?: string;
  relatedClaimId?: string;
  criteria?: Record<string, number>;
  donationDetails?: {
    id: string;
    title: string;
    category: string;
  };
  claimDetails?: {
    id: string;
    status: string;
  };
}

export interface AdminRatingQuery {
  page?: number;
  limit?: number;
  type?: string;
  minScore?: number;
  maxScore?: number;
  flaggedOnly?: boolean;
  fromUserId?: string;
  toUserId?: string;
}

export interface AdminRatingResponse {
  ratings: AdminRating[];
  total: number;
  totalPages: number;
}

// ===== RATING STATISTICS TYPES =====

export interface RatingDistribution {
  score: number;
  count: number;
  percentage: number;
}

export interface RatingByType {
  type: string;
  count: number;
  averageScore: number;
}

export interface TopRatedUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  averageRating: number;
  totalRatings: number;
  role: string;
  userType: string;
}

export interface RatingStatistics {
  totalRatings: number;
  averageRating: number;
  flaggedRatings: number;
  flaggedPercentage: number;
  distribution: RatingDistribution[];
  byType: RatingByType[];
  topRatedDonors: TopRatedUser[];
  topRatedRecipients: TopRatedUser[];
  recentTrend?: {
    last7Days: number;
    last30Days: number;
    changePercent: number;
  };
}

export interface RatingFlagData {
  ratingId: string;
  reason: string;
  notes?: string;
  notifyUsers?: boolean;
}

export interface RatingModerationData {
  ratingId: string;
  action: 'approve' | 'hide' | 'delete';
  reason?: string;
  notifyUsers?: boolean;
}
