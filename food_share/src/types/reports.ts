/**
 * Report Types and Interfaces
 * Matches backend Prisma schema
 */

// Report Type Enum
export enum ReportType {
  INAPPROPRIATE_CONTENT = 'INAPPROPRIATE_CONTENT',
  FAKE_DONATION = 'FAKE_DONATION',
  NO_SHOW = 'NO_SHOW',
  POOR_QUALITY = 'POOR_QUALITY',
  SAFETY_CONCERN = 'SAFETY_CONCERN',
  SPAM = 'SPAM',
  HARASSMENT = 'HARASSMENT',
  OTHER = 'OTHER',
}

// Report Status Enum
export enum ReportStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  DISMISSED = 'DISMISSED',
}

// Report Type Labels (for UI)
export const ReportTypeLabels: Record<ReportType, string> = {
  [ReportType.INAPPROPRIATE_CONTENT]: 'Inappropriate Content',
  [ReportType.FAKE_DONATION]: 'Fake Donation',
  [ReportType.NO_SHOW]: 'No Show',
  [ReportType.POOR_QUALITY]: 'Poor Quality',
  [ReportType.SAFETY_CONCERN]: 'Safety Concern',
  [ReportType.SPAM]: 'Spam',
  [ReportType.HARASSMENT]: 'Harassment',
  [ReportType.OTHER]: 'Other',
};

// Report Type Descriptions (for UI)
export const ReportTypeDescriptions: Record<ReportType, string> = {
  [ReportType.INAPPROPRIATE_CONTENT]: 'Content that violates community guidelines',
  [ReportType.FAKE_DONATION]: 'Donation that doesn\'t exist or is misleading',
  [ReportType.NO_SHOW]: 'User didn\'t show up for pickup',
  [ReportType.POOR_QUALITY]: 'Food quality is poor or expired',
  [ReportType.SAFETY_CONCERN]: 'Safety or health concerns',
  [ReportType.SPAM]: 'Spam or repetitive content',
  [ReportType.HARASSMENT]: 'Harassment or abusive behavior',
  [ReportType.OTHER]: 'Other issues not listed above',
};

// Report Status Labels (for UI)
export const ReportStatusLabels: Record<ReportStatus, string> = {
  [ReportStatus.PENDING]: 'Pending',
  [ReportStatus.UNDER_REVIEW]: 'Under Review',
  [ReportStatus.RESOLVED]: 'Resolved',
  [ReportStatus.DISMISSED]: 'Dismissed',
};

// User Info (simplified)
export interface ReportUser {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    displayName: string;
    avatar?: string;
  };
}

// Report Interface
export interface Report {
  id: string;
  reporterId: string;
  reporter?: ReportUser;
  reportedUserId?: string;
  reportedUser?: ReportUser;
  donationId?: string;
  donation?: {
    id: string;
    title: string;
  };
  claimId?: string;
  claim?: {
    id: string;
  };
  type: ReportType;
  title: string;
  description: string;
  evidence?: string[];
  status: ReportStatus;
  resolution?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// Create Report Data
export interface CreateReportData {
  reportedUserId?: string;
  donationId?: string;
  claimId?: string;
  type: ReportType;
  title: string;
  description: string;
  evidence?: string[];
}

// Update Report Data (admin only)
export interface UpdateReportData {
  status: ReportStatus;
  resolution?: string;
}

// Report Filters
export interface ReportFilters {
  page?: number;
  limit?: number;
  status?: ReportStatus;
  type?: ReportType;
  reporterId?: string;
  reportedUserId?: string;
}

// Report Stats
export interface ReportStats {
  totalReports: number;
  pendingReports: number;
  underReviewReports: number;
  resolvedReports: number;
  dismissedReports: number;
  reportsByType: Record<ReportType, number>;
  averageResolutionTime: number;
  recentReports: Report[];
}

// Report Trends
export interface ReportTrends {
  totalReports: number;
  reportsByDay: Array<{
    date: string;
    count: number;
  }>;
  reportsByType: Record<ReportType, number>;
  reportsByStatus: Record<ReportStatus, number>;
}

// Paginated Report Response
export interface PaginatedReportResponse {
  reports: Report[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Report Response (single)
export interface ReportResponse {
  report: Report;
  message?: string;
}

// Bulk Update Response
export interface BulkUpdateReportResponse {
  updatedCount: number;
  reports: Report[];
  message: string;
}

// Report Type Option (for UI)
export interface ReportTypeOption {
  value: ReportType;
  label: string;
  description: string;
  icon?: string;
}

// Get Report Type Options for UI
export const getReportTypeOptions = (): ReportTypeOption[] => {
  return Object.values(ReportType).map((type) => ({
    value: type,
    label: ReportTypeLabels[type],
    description: ReportTypeDescriptions[type],
  }));
};

// Validate Report Data
export const validateReportData = (data: Partial<CreateReportData>): string[] => {
  const errors: string[] = [];

  if (!data.type) {
    errors.push('Report type is required');
  }

  if (!data.title || data.title.trim().length === 0) {
    errors.push('Report title is required');
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.push('Report description must be at least 10 characters');
  }

  if (!data.reportedUserId && !data.donationId && !data.claimId) {
    errors.push('Must report a user, donation, or claim');
  }

  return errors;
};



