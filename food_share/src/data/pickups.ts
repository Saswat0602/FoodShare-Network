import { Pickup, PickupStatus } from '../types';
import { dummyUsers } from './users';
import { dummyDonations } from './donations';

export const dummyPickups: Pickup[] = [
  {
    id: 'pickup-1',
    donationId: 'donation-2',
    donation: dummyDonations.find(d => d.id === 'donation-2')!,
    donorId: 'donor-2',
    donor: dummyUsers.find(u => u.id === 'donor-2')!,
    charityId: 'charity-1',
    charity: dummyUsers.find(u => u.id === 'charity-1')!,
    volunteerId: 'volunteer-1',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-1')!,
    scheduledTime: '2024-07-22T10:00:00Z',
    pickupAddress: {
      street: '456 Oak Avenue',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94103',
      country: 'USA',
      latitude: 37.7849,
      longitude: -122.4094,
    },
    deliveryAddress: {
      street: '321 Mission Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA',
      latitude: 37.8049,
      longitude: -122.3894,
    },
    status: 'scheduled',
    createdAt: '2024-07-21T10:15:00Z',
    updatedAt: '2024-07-21T10:15:00Z',
  },
  {
    id: 'pickup-2',
    donationId: 'donation-6',
    donation: dummyDonations.find(d => d.id === 'donation-6')!,
    donorId: 'donor-3',
    donor: dummyUsers.find(u => u.id === 'donor-3')!,
    charityId: 'charity-2',
    charity: dummyUsers.find(u => u.id === 'charity-2')!,
    volunteerId: 'volunteer-2',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-2')!,
    scheduledTime: '2024-07-21T20:00:00Z',
    pickupAddress: {
      street: '789 Pine Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94104',
      country: 'USA',
      latitude: 37.7949,
      longitude: -122.3994,
    },
    deliveryAddress: {
      street: '654 Market Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94106',
      country: 'USA',
      latitude: 37.8149,
      longitude: -122.3794,
    },
    status: 'in_progress',
    createdAt: '2024-07-21T11:30:00Z',
    updatedAt: '2024-07-21T19:30:00Z',
  },
  {
    id: 'pickup-3',
    donationId: 'donation-1',
    donation: dummyDonations.find(d => d.id === 'donation-1')!,
    donorId: 'donor-1',
    donor: dummyUsers.find(u => u.id === 'donor-1')!,
    charityId: 'charity-3',
    charity: dummyUsers.find(u => u.id === 'charity-3')!,
    volunteerId: 'volunteer-3',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-3')!,
    scheduledTime: '2024-07-22T09:00:00Z',
    pickupAddress: {
      street: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      country: 'USA',
      latitude: 37.7749,
      longitude: -122.4194,
    },
    deliveryAddress: {
      street: '987 Castro Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      country: 'USA',
      latitude: 37.8249,
      longitude: -122.3694,
    },
    status: 'scheduled',
    createdAt: '2024-07-21T15:45:00Z',
    updatedAt: '2024-07-21T15:45:00Z',
  },
  {
    id: 'pickup-4',
    donationId: 'donation-4',
    donation: dummyDonations.find(d => d.id === 'donation-4')!,
    donorId: 'donor-1',
    donor: dummyUsers.find(u => u.id === 'donor-1')!,
    charityId: 'charity-1',
    charity: dummyUsers.find(u => u.id === 'charity-1')!,
    volunteerId: 'volunteer-1',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-1')!,
    scheduledTime: '2024-07-22T10:00:00Z',
    pickupAddress: {
      street: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      country: 'USA',
      latitude: 37.7749,
      longitude: -122.4194,
    },
    deliveryAddress: {
      street: '321 Mission Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'USA',
      latitude: 37.8049,
      longitude: -122.3894,
    },
    status: 'delivered',
    rating: 5,
    review: 'Excellent service! The fruits were fresh and the volunteer was very professional.',
    createdAt: '2024-07-20T16:30:00Z',
    updatedAt: '2024-07-21T14:20:00Z',
    completedAt: '2024-07-21T14:20:00Z',
  },
  {
    id: 'pickup-5',
    donationId: 'donation-3',
    donation: dummyDonations.find(d => d.id === 'donation-3')!,
    donorId: 'donor-3',
    donor: dummyUsers.find(u => u.id === 'donor-3')!,
    charityId: 'charity-2',
    charity: dummyUsers.find(u => u.id === 'charity-2')!,
    volunteerId: 'volunteer-2',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-2')!,
    scheduledTime: '2024-07-21T18:00:00Z',
    pickupAddress: {
      street: '789 Pine Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94104',
      country: 'USA',
      latitude: 37.7949,
      longitude: -122.3994,
    },
    deliveryAddress: {
      street: '654 Market Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94106',
      country: 'USA',
      latitude: 37.8149,
      longitude: -122.3794,
    },
    status: 'picked_up',
    createdAt: '2024-07-21T12:30:00Z',
    updatedAt: '2024-07-21T18:15:00Z',
  },
  {
    id: 'pickup-6',
    donationId: 'donation-5',
    donation: dummyDonations.find(d => d.id === 'donation-5')!,
    donorId: 'donor-2',
    donor: dummyUsers.find(u => u.id === 'donor-2')!,
    charityId: 'charity-3',
    charity: dummyUsers.find(u => u.id === 'charity-3')!,
    volunteerId: 'volunteer-3',
    volunteer: dummyUsers.find(u => u.id === 'volunteer-3')!,
    scheduledTime: '2024-07-23T09:00:00Z',
    pickupAddress: {
      street: '456 Oak Avenue',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94103',
      country: 'USA',
      latitude: 37.7849,
      longitude: -122.4094,
    },
    deliveryAddress: {
      street: '987 Castro Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      country: 'USA',
      latitude: 37.8249,
      longitude: -122.3694,
    },
    status: 'scheduled',
    createdAt: '2024-07-21T17:00:00Z',
    updatedAt: '2024-07-21T17:00:00Z',
  },
];

// Helper functions
export const getPickupsByStatus = (status: PickupStatus): Pickup[] => {
  return dummyPickups.filter(pickup => pickup.status === status);
};

export const getPickupsByCharity = (charityId: string): Pickup[] => {
  return dummyPickups.filter(pickup => pickup.charityId === charityId);
};

export const getPickupsByVolunteer = (volunteerId: string): Pickup[] => {
  return dummyPickups.filter(pickup => pickup.volunteerId === volunteerId);
};

export const getPickupsByDonor = (donorId: string): Pickup[] => {
  return dummyPickups.filter(pickup => pickup.donorId === donorId);
};

export const getPickupById = (id: string): Pickup | undefined => {
  return dummyPickups.find(pickup => pickup.id === id);
};

export const getScheduledPickups = (): Pickup[] => getPickupsByStatus('scheduled');
export const getInProgressPickups = (): Pickup[] => getPickupsByStatus('in_progress');
export const getCompletedPickups = (): Pickup[] => getPickupsByStatus('delivered'); 