import { User, Address } from './auth';
import { Donation } from './donations';

// Pickup Types
export interface Pickup {
  id: string;
  donationId: string;
  donation: Donation;
  donorId: string;
  donor: User;
  charityId: string;
  charity: User;
  volunteerId?: string;
  volunteer?: User;
  scheduledTime: string;
  pickupAddress: Address;
  deliveryAddress: Address;
  status: PickupStatus;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  rating?: number;
  review?: string;
}

export type PickupStatus = 
  | 'scheduled'
  | 'in_progress'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'failed';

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