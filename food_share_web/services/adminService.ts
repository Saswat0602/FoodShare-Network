import axios, { AxiosError } from 'axios';
import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import {
  AdminDashboardStats,
  AdminUserAnalytics,
  AdminDonationAnalytics,
  AdminGeographicAnalytics,
  AdminUser,
  AdminReport,
  SystemNotification,
  UserStatusUpdate,
  ReportStatusUpdate,
  UserFilters,
  ReportFilters,
  PaginatedResponse,
  AdminClaim,
  AdminDonation,
  AdminRating,
  AdminClaimQuery,
  AdminDonationQuery,
  AdminRatingQuery,
  SoftDeleteUser,
  RecoverUser,
  BulkAction,
  BulkActionResult,
  AdminStatsOverview,
  AdvancedDashboard,
  AdvancedAnalyticsQuery,
  SystemHealth,
  SystemStats,
  TimePeriod,
  CreateUserDto,
  UpdateUserDto,
} from '../types/admin';

class AdminService {
  // Security validation helper
  private validateAdminAccess(): void {
    // This should be handled by the axios interceptor, but adding extra validation
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('Authentication required');
    }
  }

  // Error handling wrapper
  private handleError(error: unknown, operation: string): never {
    console.error(`Error in ${operation}:`, error);

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error('Unauthorized access. Please login again.');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. Admin privileges required.');
      } else if (error.response?.status === 404) {
        throw new Error('Resource not found.');
      } else if (error.response?.status === 422) {
        throw new Error('Invalid data provided.');
      } else if (error.response?.status && error.response.status >= 500) {
        throw new Error('Server error. Please try again later.');
      } else if (error.code === 'NETWORK_ERROR') {
        throw new Error('Network error. Please check your connection.');
      }
    }

    throw error;
  }

  // Dashboard
  async getDashboardStats(): Promise<AdminDashboardStats> {
    try {
      this.validateAdminAccess();
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.DASHBOARD);

      if (!response.data) {
        throw new Error('Invalid response from server');
      }

      return response.data;
    } catch (error: unknown) {
      this.handleError(error, 'getDashboardStats');
    }
  }

  // Advanced Dashboard & Analytics
  async getAdvancedDashboard(query: AdvancedAnalyticsQuery = { period: TimePeriod.LAST_30_DAYS }): Promise<AdvancedDashboard> {
    try {
      const params = new URLSearchParams();
      if (query.period) params.append('period', query.period);
      if (query.startDate) params.append('startDate', query.startDate);
      if (query.endDate) params.append('endDate', query.endDate);
      if (query.includeComparison !== undefined) {
        params.append('includeComparison', query.includeComparison.toString());
      }

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ADMIN.DASHBOARD_ADVANCED}?${params.toString()}`
      );
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting advanced dashboard:', error);
      throw error;
    }
  }

  async getStatsOverview(): Promise<AdminStatsOverview> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.STATS_OVERVIEW);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting stats overview:', error);
      throw error;
    }
  }

  // Analytics
  async getUserAnalytics(period: string = '30d'): Promise<AdminUserAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_USERS, {
        params: { period }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting user analytics:', error);
      throw error;
    }
  }

  async getDonationAnalytics(period: string = '30d'): Promise<AdminDonationAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_DONATIONS, {
        params: { period }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting donation analytics:', error);
      throw error;
    }
  }

  async getGeographicAnalytics(): Promise<AdminGeographicAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_GEOGRAPHIC);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting geographic analytics:', error);
      throw error;
    }
  }

  async getClaimAnalytics(days: number = 30): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_CLAIMS, {
        params: { days }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting claim analytics:', error);
      throw error;
    }
  }

  async getReportAnalytics(days: number = 30): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_REPORTS, {
        params: { days }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting report analytics:', error);
      throw error;
    }
  }

  async getRatingAnalytics(days: number = 30): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_RATINGS, {
        params: { days }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting rating analytics:', error);
      throw error;
    }
  }

  async getRealtimeAnalytics(): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_REALTIME);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting realtime analytics:', error);
      throw error;
    }
  }

  async getPerformanceAnalytics(days: number = 30): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS_PERFORMANCE, {
        params: { days }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting performance analytics:', error);
      throw error;
    }
  }

  // User Management
  async getUsers(
    page: number = 1,
    limit: number = 10,
    filters?: UserFilters
  ): Promise<PaginatedResponse<AdminUser>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.USERS, {
        params: { page, limit, ...filters }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting users:', error);
      throw error;
    }
  }

  async getUserById(userId: string): Promise<AdminUser> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.USER_BY_ID(userId));
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }

  async createUser(userData: CreateUserDto): Promise<AdminUser> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ADMIN.USERS, userData);
      return response.data;
    } catch (error: unknown) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUser(userId: string, userData: UpdateUserDto): Promise<AdminUser> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.USER_BY_ID(userId), userData);
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async updateUserStatus(userId: string, status: UserStatusUpdate): Promise<AdminUser> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.USER_STATUS(userId), status);
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating user status:', error);
      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_USER(userId));
    } catch (error: unknown) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  async softDeleteUser(userId: string, deleteData: SoftDeleteUser): Promise<any> {
    try {
      const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.SOFT_DELETE_USER(userId), {
        data: deleteData
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error soft deleting user:', error);
      throw error;
    }
  }

  async recoverUser(userId: string, recoverData: RecoverUser): Promise<any> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.RECOVER_USER(userId), recoverData);
      return response.data;
    } catch (error: unknown) {
      console.error('Error recovering user:', error);
      throw error;
    }
  }

  async getDeletedUsers(page: number = 1, limit: number = 10): Promise<PaginatedResponse<any>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.DELETED_USERS, {
        params: { page, limit }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting deleted users:', error);
      throw error;
    }
  }

  async performBulkAction(bulkAction: BulkAction): Promise<BulkActionResult> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ADMIN.BULK_USERS, bulkAction);
      return response.data;
    } catch (error: unknown) {
      console.error('Error performing bulk action:', error);
      throw error;
    }
  }

  // Reports Management
  async getReports(
    page: number = 1,
    limit: number = 10,
    filters?: ReportFilters
  ): Promise<PaginatedResponse<AdminReport>> {
    try {
      // Prevent sending empty string filters which backend rejects (400)
      const params: Record<string, string | number> = { page, limit };
      if (filters?.type) params.type = filters.type;
      if (filters?.status) params.status = filters.status;

      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS, {
        params
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting reports:', error);
      throw error;
    }
  }

  async updateReportStatus(reportId: string, status: string, resolution?: string): Promise<AdminReport> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.REPORT_STATUS(reportId), {
        status,
        resolution
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating report status:', error);
      throw error;
    }
  }

  // Content Management - Donations
  async getDonations(query: AdminDonationQuery = {}): Promise<PaginatedResponse<AdminDonation>> {
    try {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ADMIN.DONATIONS}?${params.toString()}`
      );
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting donations:', error);
      throw error;
    }
  }

  async deleteDonation(donationId: string, reason: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_DONATION(donationId), {
        data: { reason }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error deleting donation:', error);
      throw error;
    }
  }

  // Content Management - Claims
  async getClaims(query: AdminClaimQuery = {}): Promise<PaginatedResponse<AdminClaim>> {
    try {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ADMIN.CLAIMS}?${params.toString()}`
      );
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting claims:', error);
      throw error;
    }
  }

  async deleteClaim(claimId: string, reason: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_CLAIM(claimId), {
        data: { reason }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error deleting claim:', error);
      throw error;
    }
  }

  // Content Management - Ratings
  async getRatings(query: AdminRatingQuery = {}): Promise<PaginatedResponse<AdminRating>> {
    try {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });

      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ADMIN.RATINGS}?${params.toString()}`
      );
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting ratings:', error);
      throw error;
    }
  }

  async deleteRating(ratingId: string, reason: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_RATING(ratingId), {
        data: { reason }
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error deleting rating:', error);
      throw error;
    }
  }

  async flagRating(ratingId: string, flagReason: string): Promise<{ success: boolean }> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.FLAG_RATING(ratingId), {
        flagReason
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error flagging rating:', error);
      throw error;
    }
  }

  // System Management
  async getSystemStats(): Promise<SystemStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting system stats:', error);
      throw error;
    }
  }

  async getSystemHealth(): Promise<SystemHealth> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.HEALTH);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting system health:', error);
      throw error;
    }
  }

  async getSystemSettings(): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SETTINGS);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting system settings:', error);
      throw error;
    }
  }

  async updateSystemSettings(settings: Array<{ key: string; value: string }>): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.SETTINGS, { settings });
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating system settings:', error);
      throw error;
    }
  }

  async updateSystemSetting(key: string, value: string): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.SETTING_BY_KEY(key), { value });
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating system setting:', error);
      throw error;
    }
  }

  async getModerationQueue(): Promise<any> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.MODERATION);
      return response.data;
    } catch (error: unknown) {
      console.error('Error getting moderation queue:', error);
      throw error;
    }
  }

  async sendSystemNotification(notification: SystemNotification): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ADMIN.BROADCAST_NOTIFICATION, notification);
      return response.data;
    } catch (error: unknown) {
      console.error('Error sending system notification:', error);
      throw error;
    }
  }

  // Export Data
  async exportUsers(format: 'csv' | 'excel' = 'csv'): Promise<Blob> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_USERS, {
        params: { format },
        responseType: 'blob'
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error exporting users:', error);
      throw error;
    }
  }

  async exportDonations(format: 'csv' | 'excel' = 'csv', period?: string): Promise<Blob> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.EXPORT_DONATIONS, {
        params: { format, period },
        responseType: 'blob'
      });
      return response.data;
    } catch (error: unknown) {
      console.error('Error exporting donations:', error);
      throw error;
    }
  }
}

const adminService = new AdminService();
export default adminService;
