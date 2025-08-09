// Admin Claims Management Types

export interface AdminClaim {
  id: string;
  claimantId: string;
  donationId: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  claimDate: string;
  approvedAt?: string;
  completedAt?: string;
  rejectedAt?: string;
  cancelledAt?: string;
  reason?: string;
  notes?: string;
  donation?: {
    id: string;
    title: string;
    description?: string;
    category?: string;
    urgency?: string;
  };
  claimant?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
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
