import axios, { AxiosResponse } from 'axios';
import {
  AdvancedDashboard,
  AdvancedAnalyticsQuery,
  AdminStatsOverview,
  AdminDonationQuery,
  AdminClaimQuery,
  AdminRatingQuery,
  AdminDonationResponse,
  AdminClaimResponse,
  AdminRatingResponse,
  DeletedUserResponse,
  SoftDeleteUser,
  RecoverUser,
  BulkAction,
  BulkActionResult,
  TimePeriod,
  FlagRatingResponse,
  SoftDeleteUserResponse,
  RecoverUserResponse
} from '../types/admin';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5500';

class EnhancedAdminService {
  private api = axios.create({
    baseURL: `${API_BASE_URL}/admin`,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  constructor() {
    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    // Handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            window.location.href = '/auth/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // ===== ENHANCED ANALYTICS =====

  async getAdvancedDashboard(query: AdvancedAnalyticsQuery = {}): Promise<AdvancedDashboard> {
    const params = new URLSearchParams();
    
    if (query.period) params.append('period', query.period);
    if (query.startDate) params.append('startDate', query.startDate);
    if (query.endDate) params.append('endDate', query.endDate);
    if (query.includeComparison !== undefined) {
      params.append('includeComparison', query.includeComparison.toString());
    }

    const response: AxiosResponse<AdvancedDashboard> = await this.api.get(
      `/dashboard/advanced?${params.toString()}`
    );
    return response.data;
  }

  async getStatsOverview(): Promise<AdminStatsOverview> {
    const response: AxiosResponse<AdminStatsOverview> = await this.api.get('/stats/overview');
    return response.data;
  }

  // ===== DONATION MANAGEMENT =====

  async getDonations(query: AdminDonationQuery = {}): Promise<AdminDonationResponse> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response: AxiosResponse<AdminDonationResponse> = await this.api.get(
      `/donations?${params.toString()}`
    );
    return response.data;
  }

  async deleteDonation(donationId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await this.api.delete(`/donations/${donationId}`, {
      data: { reason }
    });
    return response.data;
  }

  // ===== CLAIMS MANAGEMENT =====

  async getClaims(query: AdminClaimQuery = {}): Promise<AdminClaimResponse> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response: AxiosResponse<AdminClaimResponse> = await this.api.get(
      `/claims?${params.toString()}`
    );
    return response.data;
  }

  async deleteClaim(claimId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await this.api.delete(`/claims/${claimId}`, {
      data: { reason }
    });
    return response.data;
  }

  // ===== RATINGS MANAGEMENT =====

  async getRatings(query: AdminRatingQuery = {}): Promise<AdminRatingResponse> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const response: AxiosResponse<AdminRatingResponse> = await this.api.get(
      `/ratings?${params.toString()}`
    );
    return response.data;
  }

  async deleteRating(ratingId: string, reason: string): Promise<{ success: boolean; message: string }> {
    const response = await this.api.delete(`/ratings/${ratingId}`, {
      data: { reason }
    });
    return response.data;
  }

  async flagRating(ratingId: string, flagReason: string): Promise<FlagRatingResponse> {
    const response = await this.api.put(`/ratings/${ratingId}/flag`, {
      flagReason
    });
    return response.data;
  }

  // ===== USER SOFT DELETE & RECOVERY =====

  async softDeleteUser(userId: string, deleteData: SoftDeleteUser): Promise<SoftDeleteUserResponse> {
    const response = await this.api.delete(`/users/${userId}/soft`, {
      data: deleteData
    });
    return response.data;
  }

  async recoverUser(userId: string, recoverData: RecoverUser): Promise<RecoverUserResponse> {
    const response = await this.api.put(`/users/${userId}/recover`, recoverData);
    return response.data;
  }

  async getDeletedUsers(page: number = 1, limit: number = 10): Promise<DeletedUserResponse> {
    const response: AxiosResponse<DeletedUserResponse> = await this.api.get(
      `/users/deleted?page=${page}&limit=${limit}`
    );
    return response.data;
  }

  // ===== BULK ACTIONS =====

  async performBulkAction(bulkAction: BulkAction): Promise<BulkActionResult> {
    const response: AxiosResponse<BulkActionResult> = await this.api.post('/bulk-action', bulkAction);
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
      [TimePeriod.LAST_YEAR]: 'Last Year',
      [TimePeriod.ALL_TIME]: 'All Time'
    };
    return labels[period];
  }

  formatComparisonValue(comparison: { change: number; changePercent: number; trend: string }): {
    text: string;
    color: string;
    icon: 'up' | 'down' | 'stable';
  } {
    const isPositive = comparison.change > 0;
    const isNegative = comparison.change < 0;
    
    return {
      text: `${isPositive ? '+' : ''}${comparison.changePercent.toFixed(1)}%`,
      color: isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600',
      icon: comparison.trend === 'up' ? 'up' : comparison.trend === 'down' ? 'down' : 'stable'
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
      'UNVERIFIED': 'bg-orange-100 text-orange-800'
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

  // Export helpers
  async exportDonations(format: 'csv' | 'excel' = 'csv', period?: string): Promise<Blob> {
    const params = new URLSearchParams();
    params.append('format', format);
    if (period) params.append('period', period);

    const response = await this.api.get(`/export/donations?${params.toString()}`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async exportUsers(format: 'csv' | 'excel' = 'csv'): Promise<Blob> {
    const response = await this.api.get(`/export/users?format=${format}`, {
      responseType: 'blob'
    });
    return response.data;
  }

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
}

export const enhancedAdminService = new EnhancedAdminService();
export default enhancedAdminService;
