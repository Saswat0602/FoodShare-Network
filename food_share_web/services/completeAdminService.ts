import axiosInstance, { API_ENDPOINTS } from './axiosInstance';
import type { ModerationItem } from '../hooks/admin/useAdminModeration';
import {
  AdvancedDashboard,
  AdvancedAnalyticsQuery,
  AdminStatsOverview,
  AdminDonationQuery,
  AdminClaimQuery,
  AdminRatingQuery,
  SystemHealth,
  SystemStats,
  SoftDeleteUser,
  RecoverUser,
  BulkAction,
  BulkActionResult,
  TimePeriod,
  PaginatedResponse
} from '../types/admin';

// ===== DASHBOARD & ANALYTICS INTERFACES =====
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

export interface UserAnalytics {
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

export interface DonationAnalytics {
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

export interface GeographicAnalytics {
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

class CompleteAdminService {
  // ===== DASHBOARD & ANALYTICS =====
  
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.DASHBOARD);
    return response.data;
  }

  async getAdvancedDashboard(query: AdvancedAnalyticsQuery = { period: TimePeriod.LAST_7_DAYS }): Promise<AdvancedDashboard> {
    const params = new URLSearchParams();
    
    if (query.period) params.append('period', query.period);
    if (query.startDate) params.append('startDate', query.startDate);
    if (query.endDate) params.append('endDate', query.endDate);
    if (query.includeComparison !== undefined) {
      params.append('includeComparison', query.includeComparison.toString());
    }

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.ADMIN.DASHBOARD}?${params.toString()}`
    );
    return response.data;
  }

  async getStatsOverview(): Promise<AdminStatsOverview> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
    return response.data;
  }

  async getUserAnalytics(period: string = '30d'): Promise<UserAnalytics> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.USERS, {
      params: { period }
    });
    return response.data;
  }

  async getDonationAnalytics(period: string = '30d'): Promise<DonationAnalytics> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.DONATIONS, {
      params: { period }
    });
    return response.data;
  }

  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.GEOGRAPHIC);
    return response.data;
  }

  async getSystemStats(): Promise<SystemStats> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
    return response.data;
  }

  // ===== USER MANAGEMENT =====
  
  async getUsers(
    page: number = 1,
    limit: number = 10,
    filters?: {
      role?: string;
      userType?: string;
      verificationStatus?: string;
      isActive?: boolean;
      isVerified?: string;
      search?: string;
    }
  ): Promise<{
    users: AdminUser[];
    data: AdminUser[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  }> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.USERS, {
      params: { page, limit, ...filters }
    });
    return response.data;
  }

  async getUserDetails(userId: string): Promise<AdminUser> {
    const response = await axiosInstance.get(`${API_ENDPOINTS.ADMIN.USERS}/${userId}`);
    return response.data;
  }

  async updateUserStatus(
    userId: string, 
    status: { isActive?: boolean; isVerified?: boolean; verificationStatus?: string }
  ) {
    const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.USER_STATUS(userId), status);
    return response.data;
  }

  async softDeleteUser(userId: string, deleteData: SoftDeleteUser): Promise<{ success: boolean; message?: string }> {
    const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_USER(userId), {
      data: deleteData
    });
    return response.data;
  }

  async recoverUser(userId: string, recoverData: RecoverUser): Promise<{ success: boolean; message?: string }> {
    const response = await axiosInstance.put(`${API_ENDPOINTS.ADMIN.USERS}/${userId}/recover`, recoverData);
    return response.data;
  }

  async hardDeleteUser(userId: string) {
    const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_USER(userId));
    return response.data;
  }

  async getDeletedUsers(page: number = 1, limit: number = 10): Promise<PaginatedResponse<any>> {
    const response = await axiosInstance.get(`${API_ENDPOINTS.ADMIN.USERS}/deleted`, {
      params: { page, limit }
    });
    return response.data;
  }

  async performBulkAction(bulkAction: BulkAction): Promise<BulkActionResult> {
    const response = await axiosInstance.post(`${API_ENDPOINTS.ADMIN.USERS}/bulk`, bulkAction);
    return response.data;
  }

  // ===== CONTENT MANAGEMENT =====

  // Donations Management
  async getDonations(query: AdminDonationQuery = {}): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.ADMIN.EXPORT_DONATIONS}?${params.toString()}`
    );
    return response.data;
  }

  async deleteDonation(donationId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await axiosInstance.delete(`${API_ENDPOINTS.ADMIN.EXPORT_DONATIONS}/${donationId}`, {
      data: { reason }
    });
    return response.data;
  }

  // Claims Management
  async getClaims(query: AdminClaimQuery = {}): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.ADMIN.REPORTS}?${params.toString()}`
    );
    return response.data;
  }

  async deleteClaim(claimId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await axiosInstance.delete(`${API_ENDPOINTS.ADMIN.REPORTS}/${claimId}`, {
      data: { reason }
    });
    return response.data;
  }

  // Ratings Management
  async getRatings(query: AdminRatingQuery = {}): Promise<PaginatedResponse<any>> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.ADMIN.REPORTS}?${params.toString()}`
    );
    return response.data;
  }

  async deleteRating(ratingId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await axiosInstance.delete(`${API_ENDPOINTS.ADMIN.REPORTS}/${ratingId}`, {
      data: { reason }
    });
    return response.data;
  }

  async flagRating(ratingId: string, flagReason: string): Promise<{ success: boolean }> {
    const response = await axiosInstance.put(`${API_ENDPOINTS.ADMIN.REPORTS}/${ratingId}/flag`, {
      flagReason
    });
    return response.data;
  }

  // ===== REPORTS MANAGEMENT =====
  
  async getReports(
    page: number = 1,
    limit: number = 10,
    filters?: {
      type?: string;
      status?: string;
    }
  ): Promise<{
    reports: AdminReport[];
    data: AdminReport[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  }> {
    // Avoid sending empty strings which cause 400s on the backend
    const params: Record<string, string | number> = { page, limit };
    if (filters?.type) params.type = filters.type;
    if (filters?.status) params.status = filters.status;

    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS, {
      params
    });
    return response.data;
  }

  async updateReportStatus(reportId: string, status: string, resolution?: string) {
    const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.REPORT_STATUS(reportId), {
      status,
      resolution
    });
    return response.data;
  }

  // ===== SYSTEM SETTINGS =====
  
  async getSystemSettings(): Promise<Record<string, unknown>> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
    return response.data;
  }

  async updateSystemSetting(key: string, value: unknown): Promise<Record<string, unknown>> {
    const response = await axiosInstance.put(`${API_ENDPOINTS.ADMIN.SYSTEM_STATS}/settings/${key}`, { value });
    return response.data;
  }

  // ===== MODERATION =====
  
  async getModerationQueue(filters?: {
    type?: string;
    status?: string;
    priority?: string;
  }): Promise<{ data: ModerationItem[]; total: number; totalPages: number }> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS, {
      params: filters
    });
    const responseData = response.data;
    return {
      data: responseData.items || responseData.data || [],
      total: responseData.total || 0,
      totalPages: responseData.totalPages || 0
    };
  }

  // ===== SYSTEM HEALTH =====
  
  async getSystemHealth(): Promise<SystemHealth> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
    return response.data;
  }

  // ===== TREND ANALYTICS =====
  
  async getUserTrends(days: number = 30): Promise<unknown> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.USERS, {
      params: { days }
    });
    return response.data;
  }

  async getDonationTrends(days: number = 30): Promise<unknown> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.DONATIONS, {
      params: { days }
    });
    return response.data;
  }

  // ===== SPECIFIC ANALYTICS =====
  
  async getClaimAnalytics(period: string = '30d'): Promise<unknown> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.DONATIONS, {
      params: { period }
    });
    return response.data;
  }

  async getReportAnalytics(period: string = '30d'): Promise<unknown> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS, {
      params: { period }
    });
    return response.data;
  }

  async getRatingAnalytics(period: string = '30d'): Promise<unknown> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS, {
      params: { period }
    });
    return response.data;
  }

  // ===== NOTIFICATIONS =====
  
  async broadcastNotification(notification: {
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
    targetRole?: string;
    targetUsers?: string[];
  }) {
    const response = await axiosInstance.post(API_ENDPOINTS.ADMIN.BROADCAST_NOTIFICATION, notification);
    return response.data;
  }

  // ===== EXPORT FUNCTIONALITY =====
  
  async exportUsers(format: 'csv' | 'excel' = 'csv'): Promise<Blob> {
    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_USERS, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }

  async exportDonations(format: 'csv' | 'excel' = 'csv', period?: string): Promise<Blob> {
    const params: Record<string, string> = { format } as Record<string, string>;
    if (period) params.period = period;

    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_DONATIONS, {
      params,
      responseType: 'blob'
    });
    return response.data;
  }

  async exportClaims(format: 'csv' | 'excel' = 'csv', period?: string): Promise<Blob> {
    const params: Record<string, string> = { format } as Record<string, string>;
    if (period) params.period = period;

    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_DONATIONS, {
      params,
      responseType: 'blob'
    });
    return response.data;
  }

  async exportAnalytics(format: 'csv' | 'excel' = 'csv', type?: string): Promise<Blob> {
    const params: Record<string, string> = { format } as Record<string, string>;
    if (type) params.type = type;

    const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_DONATIONS, {
      params,
      responseType: 'blob'
    });
    return response.data;
  }

  // ===== UTILITY METHODS =====

  getTimePeriodLabel(period: TimePeriod): string {
    const labels: Record<TimePeriod, string> = {
      [TimePeriod.TODAY]: 'Today',
      [TimePeriod.YESTERDAY]: 'Yesterday',
      [TimePeriod.LAST_7_DAYS]: 'Last 7 Days',
      [TimePeriod.LAST_30_DAYS]: 'Last 30 Days',
      [TimePeriod.LAST_3_MONTHS]: 'Last 3 Months',
      [TimePeriod.LAST_6_MONTHS]: 'Last 6 Months',
      [TimePeriod.LAST_90_DAYS]: 'Last 90 Days',
      [TimePeriod.LAST_YEAR]: 'Last Year',
      [TimePeriod.ALL_TIME]: 'All Time'
    };
    return labels[period] || 'Unknown Period';
  }

  formatComparisonValue(comparison: { change: number; changePercent: number; trend: string }): {
    text: string;
    color: string;
    icon: string;
  } {
    const isPositive = comparison.change > 0;
    const isNegative = comparison.change < 0;
    
    return {
      text: `${isPositive ? '+' : ''}${comparison.changePercent.toFixed(1)}%`,
      color: isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600',
      icon: comparison.trend === 'up' ? '📈' : comparison.trend === 'down' ? '📉' : '➡️'
    };
  }

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: start.getFullYear() !== end.getFullYear() ? 'numeric' : undefined
    };
    
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
  }

  // Status badge helpers
  getStatusBadgeColor(status: string): string {
    const statusColors: Record<string, string> = {
      'ACTIVE': 'bg-green-100 text-green-800',
      'COMPLETED': 'bg-blue-100 text-blue-800',
      'CANCELLED': 'bg-red-100 text-red-800',
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'CLAIMED': 'bg-purple-100 text-purple-800',
      'EXPIRED': 'bg-gray-100 text-gray-800',
      'VERIFIED': 'bg-green-100 text-green-800',
      'UNVERIFIED': 'bg-orange-100 text-orange-800',
      'RESOLVED': 'bg-green-100 text-green-800',
      'INVESTIGATING': 'bg-blue-100 text-blue-800',
      'DISMISSED': 'bg-gray-100 text-gray-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  }

  getUrgencyBadgeColor(urgency: string): string {
    const urgencyColors: Record<string, string> = {
      'HIGH': 'bg-red-100 text-red-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'LOW': 'bg-green-100 text-green-800'
    };
    return urgencyColors[urgency] || 'bg-gray-100 text-gray-800';
  }

  // File download helper
  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  // ===== BACKWARD COMPATIBILITY ALIASES =====
  
  // Aliases for the old adminService methods
  getUserManagement = this.getUsers;
  sendSystemNotification = this.broadcastNotification;
}

// Export singleton instance
export const completeAdminService = new CompleteAdminService();
export default completeAdminService;
