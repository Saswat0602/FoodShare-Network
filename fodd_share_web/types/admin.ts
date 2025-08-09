// Admin specific types
export enum TimePeriod {
  // Commonly used semantic periods in UI
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = '7d',
  LAST_30_DAYS = '30d',
  LAST_3_MONTHS = '90d',
  LAST_6_MONTHS = '180d',
  LAST_YEAR = '1y',
  ALL_TIME = 'all',
}

export interface JumboStat {
  label: string;
  value: number;
  formattedValue: string | number;
  color: string;
  icon?: any;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  comparison?: {
    previous: number;
    change?: number;
    changePercent?: number;
    trend?: 'up' | 'down' | 'stable';
  };
  [key: string]: unknown;
}

export interface AdvancedDashboard {
  stats: {
    totalUsers: number;
    totalDonations: number;
    totalClaims: number;
    totalPickups: number;
    averageRating: number;
    successRate: number;
  };
  jumboStats: JumboStat[];
  charts?: Record<string, any>;
  donations: {
    donationsOverTime: Array<{ date: string; value: number }>;
    claimsOverTime: Array<{ date: string; value: number }>;
    completionsOverTime: Array<{ date: string; value: number }>;
    topCategories?: Array<{ category: string; count: number }>;
    urgencyDistribution?: Array<{ urgency: string; count: number }>;
    statusDistribution?: Array<{ status: string; count: number }>;
    cancellationsOverTime?: Array<{ date: string; value: number }>;
  };
  users: {
    registrationsOverTime?: Array<{ date: string; value: number }>;
    usersByRole: Array<{ role: string; count: number; percentage?: number }>;
    usersByType: Array<{ type: string; count: number; name?: string }>;
    activeUsersOverTime?: Array<{ date: string; value: number }>;
    topCities?: Array<{ city: string; state: string; userCount: number; donationCount: number }>;
  };
  platformHealth: {
    keyMetrics?: JumboStat[];
    dailyActiveUsers?: Array<{ date: string; value: number }>;
    systemLoad?: Array<{ date: string; value: number }>;
    topErrors: Array<{ error: string; count: number; lastOccurred: string }>;
  };
  insights: Array<{
    type: 'positive' | 'negative' | 'neutral';
    title: string;
    description: string;
    value?: number;
    trend?: 'up' | 'down' | 'stable';
  }>;
  comparison?: {
    period?: TimePeriod;
    stats: Record<string, { current: number; previous: number; change: number }>;
  };
  lastUpdated: string;
  [key: string]: any; // Allow additional dynamic properties for flexibility
}

export interface AdvancedAnalyticsQuery {
  period?: TimePeriod;
  includeComparison?: boolean;
  startDate?: string;
  endDate?: string;
  filters?: {
    regions?: string[];
    categories?: string[];
    userTypes?: string[];
  };
}
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface AdminDashboard {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalPickups: number;
  recentActivity: AdminActivity[];
  systemHealth: SystemHealth;
}

export interface AdminActivity {
  id: string;
  type: 'user_registration' | 'donation_created' | 'claim_made' | 'pickup_completed' | 'system_event';
  description: string;
  timestamp: string;
  userId?: string;
  metadata?: Record<string, unknown>;
}

export interface HealthMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value: string | number;
  unit?: string;
  threshold?: {
    warning: number;
    critical: number;
  };
  lastChecked?: string;
}

export interface SystemHealth {
  overall: 'healthy' | 'warning' | 'critical';
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
  version: string;
  environment: string;
  timestamp: string;
  metrics: Record<string, {
    name: string;
    status: 'healthy' | 'warning' | 'critical';
    value: string | number;
    unit?: string;
    threshold?: {
      warning: number;
      critical: number;
    };
    lastChecked?: string;
  }>;
  services: ServiceStatus[];
  lastChecked: string;
}

export interface SystemStats {
  requests: {
    total: number;
    successful: number;
    failed: number;
    averageResponseTime: number;
  };
  users: {
    online: number;
    total: number;
    active24h: number;
  };
  resources: {
    memoryUsage: number;
    cpuUsage: number;
    diskUsage: number;
    networkIO: {
      inbound: number;
      outbound: number;
    };
  };
  errors: {
    last24h: number;
    last7d: number;
    criticalErrors: Array<{
      timestamp: string;
      message: string;
      count: number;
    }>;
  };
}

export interface ServiceStatus {
  name: string;
  status: 'up' | 'down' | 'degraded' | 'running' | 'stopped';
  health?: string;
  responseTime?: number;
  lastChecked: string;
  lastHeartbeat?: string;
}

export interface AdminSettings {
  siteName: string;
  siteDescription: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  emailNotifications: boolean;
  maxUploadSize: number;
  allowedFileTypes: string[];
  socialFeatures: boolean;
  gamificationEnabled: boolean;
}

export interface ContentModerationItem {
  id: string;
  type: 'post' | 'comment' | 'user_profile' | 'donation';
  contentId: string;
  reportedBy: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'deleted';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  content: {
    text?: string;
    images?: string[];
    metadata?: Record<string, unknown>;
  };
}

export interface AdminReport {
  id: string;
  title: string;
  type: 'usage' | 'performance' | 'security' | 'financial';
  generatedAt: string;
  generatedBy: string;
  data: Record<string, unknown>;
  format: 'json' | 'csv' | 'pdf';
}

// Additional admin types for claims, donations, users, etc.
export interface AdminClaim {
  id: string;
  claimantId: string;
  donationId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
}

export interface AdminClaimQuery {
  status?: string;
  page?: number;
  limit?: number;
  [key: string]: any;
}

export interface AdminClaimResponse {
  claims: AdminClaim[];
  data?: AdminClaim[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface AdminDonation {
  id: string;
  donorId: string;
  title: string;
  status: string;
  createdAt: string;
  [key: string]: any;
}

export interface AdminDonationQuery {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
  [key: string]: any;
}

export interface AdminDonationResponse {
  donations: AdminDonation[];
  data?: AdminDonation[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface AdminRating {
  id: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  [key: string]: any;
}

export interface AdminRatingQuery {
  rating?: number;
  page?: number;
  limit?: number;
  search?: string;
  [key: string]: any;
}

export interface AdminRatingResponse {
  ratings: AdminRating[];
  data?: AdminRating[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface AdminStatsOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  [key: string]: any;
}

export interface DeletedUser {
  id: string;
  email: string;
  name: string;
  deletedAt: string;
  [key: string]: any;
}

export interface DeletedUserResponse {
  users: DeletedUser[];
  total: number;
}

export interface SoftDeleteUser {
  reason: string;
  notifyUser?: boolean;
  deleteData?: boolean;
}

export interface RecoverUser {
  recoveryReason?: string;
  notifyUser?: boolean;
}

export interface BulkAction {
  action: string;
  userIds: string[];
  reason?: string;
  notifyUsers?: boolean;
}

export interface BulkActionResult {
  success: boolean;
  processed: number;
  failed: number;
  errors?: string[];
}