// Claims Types
import { User, Donation } from './index';

export type ClaimStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type ClaimType = 
  | 'donation'
  | 'pickup'
  | 'delivery';

export interface Claim {
  id: string;
  donationId: string;
  donation: Donation;
  donationTitle?: string;
  claimantId: string;
  claimant: User;
  donor?: User;
  userId?: string;
  status: ClaimStatus;
  requestedQuantity?: number;
  confirmedQuantity?: number;
  preferredPickupTime?: string;
  scheduledPickupTime?: string;
  actualPickupTime?: string;
  pickupAddress?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  requirements?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface CreateClaimDto {
  donationId: string;
  requestedQuantity?: number;
  preferredPickupTime?: string;
  requirements?: string;
  notes?: string;
}

export interface UpdateClaimDto {
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
}

export interface ClaimFilters {
  status?: ClaimStatus | string;
  search?: string;
  category?: string;
  sortBy?: string;
  userId?: string;
  donationId?: string;
  dateFrom?: string;
  dateTo?: string;
  dateRange?: {
    from?: string;
    to?: string;
  };
  page?: number;
  limit?: number;
}

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  successRate: number;
  averageResponseTime: number;
  totalValue: number;
}

export interface ClaimAction {
  event: string;
  timestamp: Date;
  description: string;
} 