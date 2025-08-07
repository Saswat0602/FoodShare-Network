import { User, Address } from './auth';
import { Donation } from './donations';

// Claim Types
export interface Claim {
  id: string;
  donationId: string;
  donation: Donation;
  claimantId: string;
  claimant: User;
  status: ClaimStatus;
  requestedQuantity: number;
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  completedAt?: string;
}

export type ClaimStatus = 
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed';

export interface CreateClaimDto {
  donationId: string;
  requestedQuantity: number;
  scheduledPickupTime?: string;
  notes?: string;
}

export interface UpdateClaimDto {
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
  status?: ClaimStatus;
}

export interface ClaimFilters {
  status?: ClaimStatus;
  role?: 'claimant' | 'donor';
  page?: number;
  limit?: number;
}

export interface ClaimTimelineEvent {
  event: string;
  timestamp: string;
  description: string;
  actor?: {
    id: string;
    name: string;
    role: 'claimant' | 'donor';
  };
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