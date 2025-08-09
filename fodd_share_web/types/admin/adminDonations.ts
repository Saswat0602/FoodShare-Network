// Admin Donation Management Types

export interface AdminDonation {
  id: string;
  donorId: string;
  title: string;
  description?: string;
  category?: string;
  urgency?: string;
  status: string;
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  images?: string[];
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  claimedBy?: string;
  claimedAt?: string;
  completedAt?: string;

}

export interface AdminDonationQuery {
  status?: string;
  category?: string;
  urgency?: string;
  donorId?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';

}

export interface AdminDonationResponse {
  donations: AdminDonation[];
  data?: AdminDonation[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface DonationStats {
  total: number;
  active: number;
  completed: number;
  cancelled: number;
  claimed: number;
  expired: number;
  byCategory: Array<{ category: string; count: number }>;
  byUrgency: Array<{ urgency: string; count: number }>;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    donationId: string;
    donationTitle: string;
  }>;
}
