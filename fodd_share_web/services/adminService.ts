import axiosInstance from './axiosInstance';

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

class AdminService {
  private baseURL = '/admin';

  // Dashboard
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await axiosInstance.get(`${this.baseURL}/dashboard`);
    return response.data;
  }

  // Analytics
  async getUserAnalytics(period: string = '30d'): Promise<UserAnalytics> {
    const response = await axiosInstance.get(`${this.baseURL}/analytics/users`, {
      params: { period }
    });
    return response.data;
  }

  async getDonationAnalytics(period: string = '30d'): Promise<DonationAnalytics> {
    const response = await axiosInstance.get(`${this.baseURL}/analytics/donations`, {
      params: { period }
    });
    return response.data;
  }

  async getGeographicAnalytics(): Promise<GeographicAnalytics> {
    const response = await axiosInstance.get(`${this.baseURL}/analytics/geographic`);
    return response.data;
  }

  // User Management
  async getUsers(
    page: number = 1,
    limit: number = 10,
    filters?: {
      role?: string;
      userType?: string;
      verificationStatus?: string;
      isActive?: boolean;
      search?: string;
    }
  ): Promise<{
    users: AdminUser[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response = await axiosInstance.get(`${this.baseURL}/users`, {
      params: { page, limit, ...filters }
    });
    return response.data;
  }

  async updateUserStatus(userId: string, status: { isActive?: boolean; isVerified?: boolean; verificationStatus?: string }) {
    const response = await axiosInstance.put(`${this.baseURL}/users/${userId}/status`, status);
    return response.data;
  }

  async deleteUser(userId: string) {
    const response = await axiosInstance.delete(`${this.baseURL}/users/${userId}`);
    return response.data;
  }

  // Reports Management
  async getReports(
    page: number = 1,
    limit: number = 10,
    filters?: {
      type?: string;
      status?: string;
    }
  ): Promise<{
    reports: AdminReport[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Prevent sending empty string filters which backend rejects (400)
    const params: Record<string, string | number> = { page, limit };
    if (filters?.type) params.type = filters.type;
    if (filters?.status) params.status = filters.status;

    const response = await axiosInstance.get(`${this.baseURL}/reports`, {
      params
    });
    return response.data;
  }

  async updateReportStatus(reportId: string, status: string, resolution?: string) {
    const response = await axiosInstance.put(`${this.baseURL}/reports/${reportId}`, {
      status,
      resolution
    });
    return response.data;
  }

  // System Management
  async getSystemStats() {
    const response = await axiosInstance.get(`${this.baseURL}/system/stats`);
    return response.data;
  }

  async sendSystemNotification(notification: {
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'error';
    targetRole?: string;
    targetUsers?: string[];
  }) {
    const response = await axiosInstance.post(`${this.baseURL}/notifications/broadcast`, notification);
    return response.data;
  }

  // Export Data
  async exportUsers(format: 'csv' | 'excel' = 'csv') {
    const response = await axiosInstance.get(`${this.baseURL}/export/users`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }

  async exportDonations(format: 'csv' | 'excel' = 'csv', period?: string) {
    const response = await axiosInstance.get(`${this.baseURL}/export/donations`, {
      params: { format, period },
      responseType: 'blob'
    });
    return response.data;
  }
}

const adminService = new AdminService();
export default adminService;
