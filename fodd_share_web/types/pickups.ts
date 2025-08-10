// Pickup Types
import { User, Claim, Address } from './index';

export type PickupStatus = 
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'PICKED_UP'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface PickupAssignment {
  id: string;
  claimId: string;
  claim: Claim;
  volunteerId?: string;
  volunteer?: User;
  status: PickupStatus;
  
  // Scheduling
  assignedAt: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  
  // Route information
  estimatedDistance?: number;
  estimatedDuration?: number;
  actualDistance?: number;
  actualDuration?: number;
  
  // Compensation
  compensation?: number;
  compensationType?: string;
  
  // Relations
  pickupLocations: PickupLocation[];
  pickupLogs: PickupLog[];
  
  createdAt: string;
  updatedAt: string;
}

export interface PickupLocation {
  id: string;
  pickupAssignmentId: string;
  addressId: string;
  address: Address;
  type: string; // pickup, delivery
  order: number;
  estimatedArrival?: string;
  actualArrival?: string;
  notes?: string;
}

export interface PickupLog {
  id: string;
  claimId?: string;
  pickupAssignmentId?: string;
  verifiedBy: string;
  
  // Verification details
  verificationPhotos: string[];
  actualQuantity?: number;
  qualityRating?: number;
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
  
  // Location verification
  latitude?: number;
  longitude?: number;
  verifiedAt: string;
  
  // Additional notes
  notes?: string;
  issues?: string;
  
  // Signatures
  donorSignature?: string;
  recipientSignature?: string;
}

export interface CreatePickupLogDto {
  claimId?: string;
  pickupAssignmentId?: string;
  verifiedBy: string;
  verificationPhotos?: string[];
  actualQuantity?: number;
  qualityRating?: number;
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
  latitude?: number;
  longitude?: number;
  notes?: string;
  issues?: string;
  donorSignature?: string;
  recipientSignature?: string;
}

export interface Pickup {
  id: string;
  assignmentId: string;
  assignment?: PickupAssignment;
  status: PickupStatus;
  volunteerId?: string;
  volunteer?: User;
  scheduledAt: string;
  completedAt?: string;
  location: Address;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PickupFilters {
  status?: PickupStatus;
  volunteerId?: string;
  date?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface PickupStats {
  totalPickups: number;
  assignedPickups: number;
  acceptedPickups: number;
  inProgressPickups: number;
  completedPickups: number;
  cancelledPickups: number;
  averageCompletionTime: number;
  successRate: number;
  totalDistance: number;
  totalHours: number;
}

export interface PickupAction {
  type: 'accept' | 'start' | 'complete' | 'cancel' | 'verify';
  status: PickupStatus;
  timestamp: string;
  userId: string;
  userName: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
}

// Schedule Types
export interface ScheduleEvent {
  id: string;
  type: 'pickup' | 'donation' | 'delivery';
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: Address;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  relatedId: string; // pickupId or donationId
} 