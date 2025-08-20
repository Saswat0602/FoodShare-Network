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
} from '../types/admin';

class AdminService {
  // Dashboard
  async getDashboardStats(): Promise<AdminDashboardStats> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.DASHBOARD);
      return response.data;
    } catch (error: any) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  // Analytics
  async getUserAnalytics(period: string = '30d'): Promise<AdminUserAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.USERS, {
        params: { period }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error getting user analytics:', error);
      throw error;
    }
  }

  async getDonationAnalytics(period: string = '30d'): Promise<AdminDonationAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.DONATIONS, {
        params: { period }
      });
      return response.data;
    } catch (error: any) {
      console.error('Error getting donation analytics:', error);
      throw error;
    }
  }

  async getGeographicAnalytics(): Promise<AdminGeographicAnalytics> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.ANALYTICS.GEOGRAPHIC);
      return response.data;
    } catch (error: any) {
      console.error('Error getting geographic analytics:', error);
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
    } catch (error: any) {
      console.error('Error getting users:', error);
      throw error;
    }
  }

  async updateUserStatus(userId: string, status: UserStatusUpdate): Promise<AdminUser> {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.ADMIN.USER_STATUS(userId), status);
      return response.data;
    } catch (error: any) {
      console.error('Error updating user status:', error);
      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await axiosInstance.delete(API_ENDPOINTS.ADMIN.DELETE_USER(userId));
    } catch (error: any) {
      console.error('Error deleting user:', error);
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
    } catch (error: any) {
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
    } catch (error: any) {
      console.error('Error updating report status:', error);
      throw error;
    }
  }

  // System Management
  async getSystemStats(): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SYSTEM_STATS);
      return response.data;
    } catch (error: any) {
      console.error('Error getting system stats:', error);
      throw error;
    }
  }

  async sendSystemNotification(notification: SystemNotification): Promise<Record<string, unknown>> {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.ADMIN.BROADCAST_NOTIFICATION, notification);
      return response.data;
    } catch (error: any) {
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
    } catch (error: any) {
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
    } catch (error: any) {
      console.error('Error exporting donations:', error);
      throw error;
    }
  }
}

const adminService = new AdminService();
export default adminService;
