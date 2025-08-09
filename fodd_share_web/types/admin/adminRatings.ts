// Admin Ratings Management Types

export interface AdminRating {
  id: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  score?: number; // Alternative property name for rating
  comment?: string;
  type: 'DONOR' | 'RECIPIENT' | 'GENERAL';
  donationId?: string;
  isFlagged: boolean;
  flagReason?: string;
  flaggedAt?: string;
  flaggedBy?: string;
  isVisible: boolean;
  fromUser?: {
    id: string;
    name: string;
    email: string;
  };
  toUser?: {
    id: string;
    name: string;
    email: string;
  };
  donation?: {
    id: string;
    title: string;
  };
  relatedDonationId?: string;
  relatedClaimId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminRatingQuery {
  rating?: number;
  minScore?: number;
  maxScore?: number;
  type?: string;
  flaggedOnly?: boolean;
  fromUserId?: string;
  toUserId?: string;
  donationId?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown;
}

export interface AdminRatingResponse {
  ratings: AdminRating[];
  data?: AdminRating[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface RatingStats {
  total: number;
  average: number;
  byScore: Array<{ score: number; count: number }>;
  byType: Array<{ type: string; count: number; average: number }>;
  flagged: number;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    ratingId: string;
    fromUserName: string;
    toUserName: string;
    score: number;
  }>;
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
