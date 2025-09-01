// Admin Dashboard Types
import type { SystemHealth } from './adminSystem';
import * as React from 'react';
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
  icon?: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  comparison?: {
    previous: number;
    change?: number;
    changePercent?: number;
    trend?: 'up' | 'down' | 'stable';
  };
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
  charts?: Record<string, unknown>;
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

export interface AdminStatsOverview {
  totalUsers: number;
  totalDonations: number;
  totalClaims: number;
  totalPickups?: number;
  averageRating?: number;
  successRate?: number;
  pendingVerifications?: number;
  pendingReports?: number;
  flaggedRatings?: number;
  activeUsers?: number;
  activeDonations?: number;
  completedDonations?: number;
  pendingClaims?: number;
  completedClaims?: number;
  deletedUsers?: number;
}
