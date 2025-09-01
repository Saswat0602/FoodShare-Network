// Admin Claims Management Types

export interface AdminClaim {
  id: string;
  claimantId: string;
  donationId: string;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  claimDate: string;
  approvedAt?: string;
  completedAt?: string;
  rejectedAt?: string;
  cancelledAt?: string;
  reason?: string;
  notes?: string;
  scheduledPickupTime?: string;
  pickupLocation?: string;
  donation?: {
    id: string;
    title: string;
    description?: string;
    category?: string;
    urgency?: string;
    quantity?: number;
    unit?: string;
  };
  claimant?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    isVerified?: boolean;
  };
  donor?: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AdminClaimQuery {
  status?: string;
  claimantId?: string;
  donationId?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown;
}

export interface AdminClaimResponse {
  claims: AdminClaim[];
  data?: AdminClaim[]; // Alternative property name
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface ClaimStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
  cancelled: number;
  recentActivity: Array<{
    id: string;
    action: string;
    timestamp: string;
    claimId: string;
    donationTitle: string;
    claimantName: string;
  }>;
}

export interface ClaimApprovalData {
  claimId: string;
  notes?: string;
  notifyClaimant?: boolean;
}

export interface ClaimRejectionData {
  claimId: string;
  reason: string;
  notes?: string;
  notifyClaimant?: boolean;
}
