// Admin Donation Management Types

export interface AdminDonation {
  id: string;
  donorId: string;
  title: string;
  description?: string;
  category: string;
  urgency: string;
  status: string;
  quantity?: number;
  unit?: string;
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  address?: {
    city: string;
    state: string;
    street?: string;
    zipCode?: string;
  };
  images?: string[];
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  expiryDate?: string;
  claimedBy?: string | { id: string; name: string; email: string; };
  claimedAt?: string;
  completedAt?: string;
  claimsCount?: number;
  viewsCount?: number;
  donor?: {
    id: string;
    name: string;
    email: string;
    isVerified?: boolean;
  };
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
  [key: string]: unknown;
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
