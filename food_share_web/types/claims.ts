import { User } from './user';

export interface Claim {
  id: string;
  donationId: string;
  donation: {
    id: string;
    title: string;
    description?: string;
    quantity: number;
    unit: string;
    images?: Array<{
      id: string;
      imageUrl: string;
      order: number;
    }>;
    donor: {
      id: string;
      email: string;
      profile: {
        firstName: string;
        lastName: string;
        displayName: string;
        avatar?: string;
        organizationName?: string;
        phoneNumber?: string;
      };
    };
    address: {
      id: string;
      street: string;
      city: string;
      state: string;
      country: string;
      postalCode: string;
      latitude?: number;
      longitude?: number;
      landmark?: string;
      instructions?: string;
    };
  };
  claimantId: string;
  claimant: {
    id: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      displayName: string;
      avatar?: string;
      organizationName?: string;
      phoneNumber?: string;
    };
  };
  status: BackendClaimStatus;
  requestedQuantity?: number;
  confirmedQuantity?: number;
  preferredPickupTime?: string;
  scheduledPickupTime?: string;
  actualPickupTime?: string;
  requirements?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  completedAt?: string;
}

export type BackendClaimStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type ClaimStatus = 
  | 'pending'
  | 'confirmed'
  | 'scheduled'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'expired';

export interface CreateClaimData {
  donationId: string;
  requestedQuantity?: number;
  preferredPickupTime?: string;
  requirements?: string;
  notes?: string;
}

export interface UpdateClaimData {
  id: string;
  requestedQuantity?: number;
  preferredPickupTime?: string;
  requirements?: string;
  notes?: string;
}

export interface ClaimFilters {
  status?: ClaimStatus | string;
  page?: number;
  limit?: number;
  donationId?: string;
}

export interface ClaimApiResponse {
  success: boolean;
  claim: Claim;
  message?: string;
}

export interface ClaimsListResponse {
  success: boolean;
  claims: Claim[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ClaimAcceptanceData {
  claimId: string;
  scheduledPickupTime: string;
  notes?: string;
}

export interface ClaimRejectionData {
  claimId: string;
  reason: string;
}

export interface ClaimManagementData {
  claims: Claim[];
  total: number;
  pendingCount: number;
  confirmedCount: number;
  completedCount: number;
}

// Additional types for Redux slice
export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  successRate: number;
}

export interface CreateClaimDto {
  donationId: string;
  requestedQuantity?: number;
  preferredPickupTime?: string;
  requirements?: string;
  notes?: string;
}

export interface UpdateClaimDto {
  requestedQuantity?: number;
  preferredPickupTime?: string;
  requirements?: string;
  notes?: string;
}