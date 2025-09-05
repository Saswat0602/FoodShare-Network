export interface Claim {
  id: string;
  donationId: string;
  donation: {
    id: string;
    title: string;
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
  status: ClaimStatus;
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

export type ClaimStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'SCHEDULED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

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
  confirmedQuantity?: number;
  preferredPickupTime?: string;
  scheduledPickupTime?: string;
  requirements?: string;
  notes?: string;
}

export interface ClaimFilters {
  status?: ClaimStatus;
  page?: number;
  limit?: number;
}

export interface ClaimResponse {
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