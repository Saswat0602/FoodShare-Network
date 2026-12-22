import {
  Donation,
  DonationStatus,
  FoodCategory,
  DonationUrgency,
} from '@prisma/client';

export const mockDonation: Partial<Donation> = {
  id: 'donation-id-123',
  title: 'Fresh Vegetables',
  description: 'Organic vegetables from local farm',
  category: FoodCategory.FRUITS_VEGETABLES,
  quantity: 10,
  unit: 'kg',
  urgency: DonationUrgency.MEDIUM,
  status: DonationStatus.ACTIVE,
  donorId: 'donor-id-123',
  addressId: 'address-id-123',
  availableFrom: new Date('2025-10-15'),
  availableUntil: new Date('2025-10-22'),
  expiryDate: new Date('2025-10-25'),
  isPublic: true,
  isFree: true,
  createdAt: new Date('2025-10-15'),
  updatedAt: new Date('2025-10-15'),
};

export const mockExpiredDonation: Partial<Donation> = {
  ...mockDonation,
  id: 'expired-donation-id',
  status: DonationStatus.EXPIRED,
  availableUntil: new Date('2025-10-01'),
};

export const mockClaimedDonation: Partial<Donation> = {
  ...mockDonation,
  id: 'claimed-donation-id',
  status: DonationStatus.CLAIMED,
};

export const mockDonationWithAddress = {
  ...mockDonation,
  address: {
    id: 'address-id-123',
    userId: 'donor-id-123',
    street: '123 Test Street',
    city: 'Test City',
    state: 'TS',
    zipCode: '12345',
    country: 'Test Country',
    latitude: 40.7128,
    longitude: -74.006,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  },
};
