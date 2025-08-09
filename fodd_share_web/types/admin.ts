// Enhanced Admin Types for Frontend

export enum TimePeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = '7d',
  LAST_30_DAYS = '30d',
  LAST_3_MONTHS = '3m',
  LAST_6_MONTHS = '6m',
  LAST_YEAR = '1y',
  ALL_TIME = 'all'
}

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  label?: string;
  metadata?: any;
}

export interface ComparisonMetric {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
}

export interface JumboStat {
  label: string;
  value: number;
  formattedValue: string;
  icon: string;
  color: string;
  comparison?: ComparisonMetric;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
}

export interface AdvancedAnalyticsQuery {
  period?: TimePeriod;
  startDate?: string;
  endDate?: string;
  includeComparison?: boolean;
}

export interface DonationAnalyticsDetail {
  donationsOverTime: TimeSeriesDataPoint[];
  claimsOverTime: TimeSeriesDataPoint[];
  completionsOverTime: TimeSeriesDataPoint[];
  cancellationsOverTime: TimeSeriesDataPoint[];
  totalDonations: ComparisonMetric;
  totalClaims: ComparisonMetric;
  completionRate: ComparisonMetric;
  cancellationRate: ComparisonMetric;
  averageClaimTime: ComparisonMetric;
  topCategories: Array<{
    category: string;
    count: number;
    percentage: number;
    change: number;
  }>;
  urgencyDistribution: Array<{
    urgency: string;
    count: number;
    percentage: number;
  }>;
  statusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

export interface UserAnalyticsDetail {
  registrationsOverTime: TimeSeriesDataPoint[];
  activeUsersOverTime: TimeSeriesDataPoint[];
  deletedUsersOverTime: TimeSeriesDataPoint[];
  totalUsers: ComparisonMetric;
  activeUsers: ComparisonMetric;
  verifiedUsers: ComparisonMetric;
  deletedUsers: ComparisonMetric;
  usersByRole: Array<{
    role: string;
    count: number;
    percentage: number;
    change: number;
  }>;
  usersByType: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
  verificationStatusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  topCities: Array<{
    city: string;
    state: string;
    userCount: number;
    donationCount: number;
  }>;
}

export interface PlatformHealth {
  keyMetrics: JumboStat[];
  dailyActiveUsers: TimeSeriesDataPoint[];
  systemLoad: TimeSeriesDataPoint[];
  averageResponseTime: number;
  errorRate: number;
  uptime: number;
  topErrors: Array<{
    error: string;
    count: number;
    lastOccurred: string;
  }>;
}

export interface AdvancedDashboard {
  jumboStats: JumboStat[];
  donations: DonationAnalyticsDetail;
  users: UserAnalyticsDetail;
  platformHealth: PlatformHealth;
  generatedAt: string;
  period: string;
  customDateRange?: {
    start: string;
    end: string;
  };
}

// Management Types
export interface AdminDonationQuery {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  urgency?: string;
  donorId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  includeClaimed?: boolean;
  includeExpired?: boolean;
}

export interface AdminClaimQuery {
  page?: number;
  limit?: number;
  status?: string;
  claimantId?: string;
  donationId?: string;
  startDate?: string;
  endDate?: string;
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

export interface AdminDonation {
  id: string;
  title: string;
  description: string;
  category: string;
  urgency: string;
  status: string;
  quantity: number;
  unit: string;
  expiryDate: Date;
  donor: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
  };
  address: {
    street: string;
    city: string;
    state: string;
  };
  createdAt: Date;
  claimsCount: number;
  viewsCount: number;
  claimedAt?: Date;
  claimedBy?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AdminClaim {
  id: string;
  status: string;
  claimant: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
  };
  donation: {
    id: string;
    title: string;
    category: string;
    quantity: number;
    unit: string;
  };
  donor: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: Date;
  scheduledPickupTime?: Date;
  completedAt?: Date;
  notes?: string;
  pickupLocation?: string;
}

export interface AdminRating {
  id: string;
  type: string;
  score: number;
  comment?: string;
  fromUser: {
    id: string;
    name: string;
    email: string;
  };
  toUser: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: Date;
  isFlagged: boolean;
  flagReason?: string;
  relatedDonationId?: string;
  relatedClaimId?: string;
}

export interface DeletedUser {
  id: string;
  email: string;
  role: string;
  userType: string;
  profile?: {
    firstName: string;
    lastName: string;
    organizationName?: string;
  };
  deletedAt: Date;
  deletedBy: string;
  deletionReason?: string;
  originalCreatedAt: Date;
  daysSinceCreation: number;
  daysSinceDeletion: number;
  totalDonations: number;
  totalClaims: number;
  canRecover: boolean;
}

export interface SoftDeleteUser {
  reason: string;
  notifyUser?: boolean;
}

export interface RecoverUser {
  recoveryReason?: string;
  notifyUser?: boolean;
}

export interface BulkAction {
  ids: string[];
  action: 'delete' | 'recover' | 'activate' | 'deactivate' | 'verify' | 'unverify';
  reason?: string;
}

export interface AdminStatsOverview {
  totalUsers: number;
  activeUsers: number;
  deletedUsers: number;
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalClaims: number;
  pendingClaims: number;
  completedClaims: number;
  totalRatings: number;
  flaggedRatings: number;
  averageRating: number;
  pendingReports: number;
  pendingVerifications: number;
}

// Response Types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  totalPages: number;
  currentPage: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface AdminDonationResponse extends PaginatedResponse<AdminDonation> {}
export interface AdminClaimResponse extends PaginatedResponse<AdminClaim> {}
export interface AdminRatingResponse extends PaginatedResponse<AdminRating> {}
export interface DeletedUserResponse extends PaginatedResponse<DeletedUser> {}

export interface BulkActionResult {
  action: string;
  totalProcessed: number;
  successful: number;
  failed: number;
  results: Array<{
    id: string;
    success: boolean;
    error?: string;
    result?: any;
  }>;
}
