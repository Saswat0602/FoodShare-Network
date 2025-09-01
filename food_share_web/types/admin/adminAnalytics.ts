// Admin Analytics Types

export interface AdminAnalytics {
  overview: AnalyticsOverview;
  userMetrics: UserAnalytics;
  donationMetrics: DonationAnalytics;
  claimMetrics: ClaimAnalytics;
  geographicData: GeographicAnalytics;
  timeSeriesData: TimeSeriesAnalytics;
  performanceMetrics: PerformanceAnalytics;
  conversionMetrics: ConversionAnalytics;
}

export interface AnalyticsOverview {
  totalUsers: number;
  activeUsers: number;
  totalDonations: number;
  totalClaims: number;
  successRate: number;
  averageResponseTime: number;
  userGrowthRate: number;
  donationGrowthRate: number;
}

export interface UserAnalytics {
  newRegistrations: number;
  activeUsers: number;
  retentionRate: number;
  usersByRole: Array<{ role: string; count: number; percentage: number }>;
  usersByRegion: Array<{ region: string; count: number }>;
  userActivity: Array<{ date: string; activeUsers: number; newUsers: number }>;
  topUsers: Array<{ id: string; name: string; donationsCount: number; claimsCount: number }>;
}

export interface DonationAnalytics {
  totalDonations: number;
  completedDonations: number;
  cancelledDonations: number;
  averageCompletionTime: number;
  donationsByCategory: Array<{ category: string; count: number; percentage: number }>;
  donationsByUrgency: Array<{ urgency: string; count: number }>;
  donationsTrend: Array<{ date: string; created: number; completed: number; cancelled: number }>;
  topDonors: Array<{ id: string; name: string; donationsCount: number; totalValue: number }>;
}

export interface ClaimAnalytics {
  totalClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  averageClaimTime: number;
  claimsByStatus: Array<{ status: string; count: number; percentage: number }>;
  claimsTrend: Array<{ date: string; created: number; approved: number; rejected: number }>;
  topClaimants: Array<{ id: string; name: string; claimsCount: number; successRate: number }>;
}

export interface GeographicAnalytics {
  usersByCity: Array<{ city: string; state: string; userCount: number; donationCount: number }>;
  donationsByRegion: Array<{ region: string; count: number; completionRate: number }>;
  claimsByRegion: Array<{ region: string; count: number; approvalRate: number }>;
  topRegions: Array<{ region: string; activity: number; growth: number }>;
}

export interface TimeSeriesAnalytics {
  daily: Array<{ date: string; users: number; donations: number; claims: number }>;
  weekly: Array<{ week: string; users: number; donations: number; claims: number }>;
  monthly: Array<{ month: string; users: number; donations: number; claims: number }>;
  hourly: Array<{ hour: number; activity: number }>;
}

export interface PerformanceAnalytics {
  averageLoadTime: number;
  errorRate: number;
  apiResponseTimes: Array<{ endpoint: string; averageTime: number; errorRate: number }>;
  systemLoad: Array<{ timestamp: string; cpu: number; memory: number; requests: number }>;
  uptime: number;
}

export interface ConversionAnalytics {
  signupConversion: number;
  donationConversion: number;
  claimConversion: number;
  funnelData: Array<{ stage: string; users: number; conversionRate: number }>;
  dropoffPoints: Array<{ stage: string; dropoffRate: number; reason?: string }>;
}

export interface AnalyticsQuery {
  startDate: string;
  endDate: string;
  granularity?: 'hour' | 'day' | 'week' | 'month';
  metrics?: string[];
  filters?: {
    userTypes?: string[];
    regions?: string[];
    categories?: string[];
  };
  groupBy?: string[];
}

export interface AnalyticsExport {
  format: 'json' | 'csv' | 'xlsx';
  data: AdminAnalytics;
  generatedAt: string;
  parameters: AnalyticsQuery;
}
