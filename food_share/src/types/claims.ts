import { User } from './user';
import { Donation } from './donations';

export interface Claim {
  id: string;
  donationId: string;
  donation: Donation;
  claimantId: string;
  claimant: User;
  status: ClaimStatus;
  requestedQuantity: number;
  confirmedQuantity?: number;
  notes?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupAddress?: string;
  scheduledPickupTime?: string;
  requirements?: string;
  volunteerId?: string;
  volunteer?: User;
  createdAt: string;
  updatedAt: string;
}

export type ClaimStatus = 
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CONFIRMED'
  | 'PICKED_UP'
  | 'COMPLETED'
  | 'CANCELLED';

export type ClaimAction = 
  | 'APPROVE'
  | 'REJECT'
  | 'CONFIRM'
  | 'PICKUP'
  | 'COMPLETE'
  | 'CANCEL';

export interface CreateClaimDto {
  donationId: string;
  requestedQuantity: number;
  notes?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupAddress?: string;
  requirements?: string;
  preferredPickupTime?: string;
}

export interface UpdateClaimDto {
  status?: ClaimStatus;
  confirmedQuantity?: number;
  notes?: string;
  pickupDate?: string;
  pickupTime?: string;
  pickupAddress?: string;
  scheduledPickupTime?: string;
  volunteerId?: string;
}

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  completedClaims: number;
  averageResponseTime: number;
  successRate: number;
}

export interface ClaimTimeline {
  id: string;
  claimId: string;
  action: ClaimAction;
  status: ClaimStatus;
  performedBy: string;
  performedByUser?: User;
  notes?: string;
  timestamp: string;
}

export interface ClaimFilters {
  status?: ClaimStatus;
  donationId?: string;
  claimantId?: string;
  volunteerId?: string;
  pickupDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ClaimResponse {
  claims: Claim[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
} 