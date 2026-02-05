// Admin Types - Main Export File

// Dashboard & Stats
export * from './adminDashboard';

// User Management
export * from './adminUsers';

// Content Management
export * from './adminDonations';
export * from './adminClaims';
export * from './adminRatings';
export type { RatingStatistics, RatingDistribution, RatingByType, TopRatedUser } from './adminRatings';

// System Management
export * from './adminSystem';
export * from './adminModeration';
export * from './adminSettings';

// Analytics & Reporting
export * from './adminAnalytics';
export * from './adminReports';

// Service Types
export * from './adminServices';

// Common admin interfaces for hooks and services
export interface AdminApiResponse<T> {
  data: T;
  total?: number;
  totalPages?: number;
  page?: number;
  limit?: number;
  success: boolean;
  message?: string;
}

export interface AdminError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface AdminPaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminSearchQuery extends AdminPaginationQuery {
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface AdminFilterQuery extends AdminSearchQuery {
  status?: string;
  type?: string;
  category?: string;
}
