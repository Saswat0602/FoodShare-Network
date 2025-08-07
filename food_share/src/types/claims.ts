// Claims Types
import { User, Donation } from './index';

export type ClaimStatus = 
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'expired';

export type ClaimType = 
  | 'donation'
  | 'pickup'
  | 'delivery';

export interface Claim {
  id: string;
  donationId: string;
  donation: Donation;
  claimantId: string;
  claimant: User;
  donorId: string;
  donor: User;
  status: ClaimStatus;
  type: ClaimType;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupInstructions?: string;
  pickupTime?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClaimDto {
  donationId: string;
  quantity: number;
  unit: string;
  pickupAddress: string;
  pickupInstructions?: string;
  pickupTime?: string;
}

export interface UpdateClaimDto {
  status?: ClaimStatus;
  pickupInstructions?: string;
  pickupTime?: string;
  cancellationReason?: string;
}

export interface ClaimFilters {
  status?: ClaimStatus;
  type?: ClaimType;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  averageProcessingTime: number;
  successRate: number;
}

export interface ClaimAction {
  id: string;
  type: 'confirm' | 'cancel' | 'complete' | 'start';
  status: ClaimStatus;
  timestamp: string;
  userId: string;
  userName: string;
  notes?: string;
} 