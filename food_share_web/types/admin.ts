// Admin Types
export interface AdminDashboardStats {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalVolunteers: number;
  activeDonations: number;
  completedPickups: number;
  pendingVerifications: number;
  impactMetrics: {
    foodSaved: number;
    co2Reduced: number;
    peopleHelped: number;
  };
}

export interface AdminUserAnalytics {
  userGrowth: Array<{
    date: string;
    total: number;
    new: number;
  }>;
  usersByRole: Array<{
    role: string;
    count: number;
    percentage: number;
  }>;
  usersByType: Array<{
    type: string;
    count: number;
  }>;
  activeUsers: Array<{
    date: string;
    active: number;
  }>;
}

export interface AdminDonationAnalytics {
  donationStats: Array<{
    date: string;
    donations: number;
    claims: number;
    completed: number;
  }>;
  donationsByCategory: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  donationsByUrgency: Array<{
    urgency: string;
    count: number;
  }>;
  averagePickupTime: number;
  completionRate: number;
}

export interface AdminGeographicAnalytics {
  donationsByLocation: Array<{
    city: string;
    state: string;
    count: number;
    lat: number;
    lng: number;
  }>;
  topDonatingAreas: Array<{
    area: string;
    donations: number;
    claims: number;
  }>;
}

export interface AdminUser {
  id: string;
  email: string;
  role: string;
  userType: string;
  isActive: boolean;
  isVerified: boolean;
  verificationStatus: string;
  profile?: {
    firstName: string;
    lastName: string;
    organizationName?: string;
  };
  createdAt: string;
  lastLoginAt?: string;
  totalDonations: number;
  totalClaims: number;
  impactScore: number;
}

export interface AdminReport {
  id: string;
  type: string;
  status: string;
  reporterName: string;
  reportedUserName: string;
  description: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface SystemNotification {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  targetRole?: string;
  targetUsers?: string[];
}

export interface UserStatusUpdate {
  isActive?: boolean;
  isVerified?: boolean;
  verificationStatus?: string;
}

export interface ReportStatusUpdate {
  status: string;
  resolution?: string;
}

export interface UserFilters {
  role?: string;
  userType?: string;
  verificationStatus?: string;
  isActive?: boolean;
  search?: string;
}

export interface ReportFilters {
  type?: string;
  status?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Admin Claim types
export interface AdminClaim {
  id: string;
  donationId: string;
  donorId: string;
  recipientId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  scheduledPickupTime?: string;
  completedAt?: string;
  notes?: string;
  pickupLocation?: string;
  donor: {
    id: string;
    name: string;
    email: string;
  };
  recipient: {
    id: string;
    name: string;
    email: string;
  };
  claimant?: {
    id: string;
    name: string;
    email: string;
    isVerified?: boolean;
  };
  donation: {
    id: string;
    title: string;
    category: string;
    quantity?: number;
    unit?: string;
  };
}

export interface AdminClaimQuery {
  page?: number;
  limit?: number;
  status?: string;
  donorId?: string;
  recipientId?: string;
  claimantId?: string;
  donationId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  [key: string]: unknown;
}

export interface AdminDonation {
  id: string;
  title: string;
  description?: string;
  category: string;
  quantity: number;
  unit: string;
  status: string;
  urgency: string;
  createdAt: string;
  updatedAt: string;
  donor: {
    id: string;
    name: string;
    email: string;
    isVerified?: boolean;
  };
  location?: {
    address: string;
    city: string;
    state: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  images?: string[];
  expiryDate?: string;
  pickupInstructions?: string;
  address?: {
    city: string;
    state: string;
  };
  claimsCount?: number;
  viewsCount?: number;
  claimedBy?: {
    id: string;
    name: string;
  };
}

export interface AdminDonationQuery {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  donorId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  urgency?: string;
  [key: string]: unknown;
}

export interface AdminRating {
  id: string;
  donationId: string;
  donorId: string;
  recipientId: string;
  rating: number;
  score?: number;
  comment?: string;
  isFlagged?: boolean;
  flagReason?: string;
  type?: string;
  relatedDonationId?: string;
  relatedClaimId?: string;
  createdAt: string;
  updatedAt: string;
  donor: {
    id: string;
    name: string;
    email: string;
  };
  recipient: {
    id: string;
    name: string;
    email: string;
  };
  donation: {
    id: string;
    title: string;
    category: string;
  };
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
}

export interface AdminRatingQuery {
  page?: number;
  limit?: number;
  rating?: number;
  type?: string;
  minScore?: number;
  maxScore?: number;
  flaggedOnly?: boolean;
  fromUserId?: string;
  toUserId?: string;
  donorId?: string;
  recipientId?: string;
  donationId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  [key: string]: unknown;
}

// Health and system types
export interface HealthMetric {
  value: number | string;
  unit?: string;
  status: 'healthy' | 'warning' | 'critical';
  threshold?: {
    warning: number;
    critical: number;
  };
  lastChecked?: string;
}

export interface SystemHealth {
  overall: 'healthy' | 'warning' | 'critical';
  uptime: number;
  version: string;
  environment: string;
  metrics: Record<string, HealthMetric>;
  services: Array<{
    name: string;
    status: 'running' | 'stopped' | 'error';
    health: string;
    responseTime: number;
    lastHeartbeat?: string;
  }>;
}

export interface SystemStats {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageResponseTime: number;
  };
  resources: {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkUsage: number;
  };
  errors: {
    last24h: number;
    last7d: number;
    last30d: number;
    criticalErrors: Array<{
      message: string;
      timestamp: string;
      count: number;
    }>;
  };
}

export interface AdminStatsOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalVolunteers: number;
  activeDonations: number;
  completedPickups: number;
  pendingVerifications: number;
  pendingReports?: number;
  flaggedRatings?: number;
  activeUsers?: number;
  completedDonations?: number;
  pendingClaims?: number;
  completedClaims?: number;
  averageRating?: number;
  deletedUsers?: number;
  impactMetrics: {
    foodSaved: number;
    co2Reduced: number;
    peopleHelped: number;
  };
}

// User management types
export interface SoftDeleteUser {
  userId?: string;
  reason?: string;
  notifyUser?: boolean;
}

export interface RecoverUser {
  userId?: string;
  recoveryReason?: string;
  notifyUser?: boolean;
}

export interface DeletedUser {
  id: string;
  email: string;
  role?: string;
  userType?: string;
  phone?: string;
  isVerified?: boolean;
  isActive?: boolean;
  createdAt?: string;
  totalDonations?: number;
  totalClaims?: number;
  deletionReason?: string;
  deletedAt: string;
  deletedBy: string;
  reason?: string;
}

export interface BulkAction {
  userIds: string[];
  action: 'activate' | 'deactivate' | 'delete' | 'verify' | 'unverify' | 'suspend';
  reason?: string;
}

export interface BulkActionResult {
  success: boolean;
  message: string;
  results: Array<{
    userId: string;
    success: boolean;
    error?: string;
  }>;
}

export interface JumboStat {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'increase' | 'decrease';
  icon?: string | React.ComponentType<{ className?: string }>;
  color?: string;
  formattedValue?: string;
  label?: string;
  subtitle?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'stable';
  };
  comparison?: {
    period: string;
    value: number;
    change: number;
    changePercent: number;
    trend: 'up' | 'down' | 'stable';
    previous: number;
  };
}

// Time period types
export enum TimePeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = '7d',
  LAST_30_DAYS = '30d',
  LAST_3_MONTHS = '3m',
  LAST_6_MONTHS = '6m',
  LAST_90_DAYS = '90d',
  LAST_YEAR = '1y',
  ALL_TIME = 'all'
}

// Advanced analytics types
export interface AdvancedDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: DashboardWidget[];
  createdAt: string;
  updatedAt: string;
  jumboStats: Array<{
    title: string;
    value: string | number;
    change?: string;
    changeType?: 'increase' | 'decrease';
    icon?: string | React.ComponentType<{ className?: string }>;
  }>;
  donations: {
    donationsOverTime: Array<{ date: string; donations: number }>;
    claimsOverTime: Array<{ date: string; claims: number }>;
    completionsOverTime: Array<{ date: string; completions: number }>;
    cancellationsOverTime: Array<{ date: string; cancellations: number }>;
    topCategories: Array<{ category: string; count: number; percentage: number }>;
    urgencyDistribution: Array<{ urgency: string; count: number }>;
    statusDistribution: Array<{ status: string; count: number; percentage: number }>;
  };
  users: {
    registrationsOverTime: Array<{ date: string; registrations: number }>;
    usersByRole: Array<{ role: string; count: number; percentage: number }>;
    usersByType: Array<{ type: string; count: number; percentage: number }>;
    activeUsersOverTime: Array<{ date: string; active: number }>;
    topCities: Array<{ city: string; count: number; state: string; donationCount: number; userCount: number }>;
  };
  platformHealth: {
    keyMetrics: Array<{ 
      title: string; 
      value: string | number; 
      change?: string; 
      changeType?: 'increase' | 'decrease';
      icon?: string | React.ComponentType<{ className?: string }>;
      color?: string;
      formattedValue?: string;
      label?: string;
    }>;
    dailyActiveUsers: Array<{ date: string; users: number }>;
    systemLoad: Array<{ date: string; load: number }>;
    topErrors: Array<{ error: string; count: number; percentage: number; lastOccurred: string }>;
  };
}

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'list';
  title: string;
  config: Record<string, unknown>;
  data?: unknown;
}

export interface AdvancedAnalyticsQuery {
  period: TimePeriod;
  includeComparison?: boolean;
  startDate?: string;
  endDate?: string;
  filters?: Record<string, unknown>;
  groupBy?: string[];
  metrics?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
}

// Advanced Dashboard Types
export interface AdvancedDashboard {
  jumboStats: JumboStats;
  donations: DonationData;
  users: UserData;
  platformHealth: PlatformHealth;
  timeSeriesData: TimeSeriesData;
  comparison: ComparisonData;
  systemHealth: SystemHealthMetrics;
}

export interface JumboStats {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalReports: number;
  activeUsers: number;
  pendingReports: number;
  systemUptime: string;
  responseTime: number;
}

export interface DonationData {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
  byCategory: CategoryStats[];
  byStatus: StatusStats[];
  recent: RecentDonation[];
}

export interface UserData {
  total: number;
  active: number;
  inactive: number;
  byRole: RoleStats[];
  byType: TypeStats[];
  recent: RecentUser[];
}

export interface PlatformHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: string;
  responseTime: number;
  errorRate: number;
  lastChecked: string;
}

export interface TimeSeriesData {
  users: TimeSeriesPoint[];
  donations: TimeSeriesPoint[];
  claims: TimeSeriesPoint[];
  reports: TimeSeriesPoint[];
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export interface ComparisonData {
  period: string;
  users: ComparisonMetric;
  donations: ComparisonMetric;
  claims: ComparisonMetric;
  reports: ComparisonMetric;
}

export interface ComparisonMetric {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
}

export interface SystemHealthMetrics {
  database: HealthMetric;
  api: HealthMetric;
  storage: HealthMetric;
  cache: HealthMetric;
  queue: HealthMetric;
}

export interface HealthMetric {
  status: 'healthy' | 'warning' | 'critical';
  responseTime: number;
  lastChecked: string;
  details?: string;
}

export interface CategoryStats {
  category: string;
  count: number;
  percentage: number;
}

export interface StatusStats {
  status: string;
  count: number;
  percentage: number;
}

export interface RoleStats {
  role: string;
  count: number;
  percentage: number;
}

export interface TypeStats {
  type: string;
  count: number;
  percentage: number;
}

export interface RecentDonation {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  donorName: string;
}

export interface RecentUser {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  lastLoginAt?: string;
}

// Advanced Analytics Query
export interface AdvancedAnalyticsQuery {
  period?: string;
  startDate?: string;
  endDate?: string;
  includeComparison?: boolean;
}

// Admin Stats Overview
export interface AdminStatsOverview {
  platform: PlatformOverview;
  users: UserOverview;
  donations: DonationOverview;
  claims: ClaimOverview;
  reports: ReportOverview;
  system: SystemOverview;
}

export interface PlatformOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalReports: number;
  activeUsers: number;
  systemUptime: string;
}

export interface UserOverview {
  total: number;
  active: number;
  inactive: number;
  byRole: RoleDistribution[];
  growth: GrowthMetric;
}

export interface DonationOverview {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
  byCategory: CategoryDistribution[];
  growth: GrowthMetric;
}

export interface ClaimOverview {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
  growth: GrowthMetric;
}

export interface ReportOverview {
  total: number;
  pending: number;
  resolved: number;
  dismissed: number;
  byType: TypeDistribution[];
  growth: GrowthMetric;
}

export interface SystemOverview {
  uptime: string;
  responseTime: number;
  errorRate: number;
  lastBackup: string;
  storageUsed: string;
}

export interface RoleDistribution {
  role: string;
  count: number;
  percentage: number;
}

export interface CategoryDistribution {
  category: string;
  count: number;
  percentage: number;
}

export interface TypeDistribution {
  type: string;
  count: number;
  percentage: number;
}

export interface GrowthMetric {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
}

// Content Management Types
export interface AdminDonation {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  donorId: string;
  donorName: string;
  createdAt: string;
  updatedAt: string;
  pickupDeadline?: string;
  location?: string;
}

export interface AdminClaim {
  id: string;
  donationId: string;
  donationTitle: string;
  recipientId: string;
  recipientName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  pickupDate?: string;
  notes?: string;
}

export interface AdminRating {
  id: string;
  donorId: string;
  donorName: string;
  recipientId: string;
  recipientName: string;
  rating: number;
  comment?: string;
  createdAt: string;
  donationId?: string;
  claimId?: string;
}

// Query Types
export interface AdminDonationQuery {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  donorId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface AdminClaimQuery {
  page?: number;
  limit?: number;
  status?: string;
  recipientId?: string;
  donorId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface AdminRatingQuery {
  page?: number;
  limit?: number;
  minRating?: number;
  maxRating?: number;
  donorId?: string;
  recipientId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

// User Management Types
export interface SoftDeleteUser {
  reason: string;
  notifyUser?: boolean;
  deleteData?: boolean;
}

export interface RecoverUser {
  reason: string;
  notifyUser?: boolean;
  restoreData?: boolean;
}

export interface BulkAction {
  action: 'activate' | 'deactivate' | 'delete' | 'softDelete' | 'recover';
  userIds: string[];
  reason?: string;
  notifyUsers?: boolean;
}

export interface BulkActionResult {
  success: boolean;
  processed: number;
  failed: number;
  results: Array<{
    userId: string;
    success: boolean;
    error?: string;
  }>;
}

// System Types
export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: string;
  responseTime: number;
  errorRate: number;
  lastChecked: string;
  services: ServiceHealth[];
}

export interface ServiceHealth {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  responseTime: number;
  lastChecked: string;
  details?: string;
}

export interface SystemStats {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalReports: number;
  systemUptime: string;
  responseTime: number;
  errorRate: number;
  lastBackup: string;
  storageUsed: string;
  activeConnections: number;
}