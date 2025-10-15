import { User, UserRole, UserType, VerificationStatus } from '@prisma/client';

export const mockUser: Partial<User> = {
  id: 'test-user-id-123',
  email: 'test@example.com',
  password: '$2b$12$hashedpassword',
  role: UserRole.DONOR,
  userType: UserType.INDIVIDUAL,
  isActive: true,
  isVerified: true,
  verificationStatus: VerificationStatus.VERIFIED,
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01'),
  lastLoginAt: new Date('2025-01-01'),
};

export const mockDonor: Partial<User> = {
  ...mockUser,
  id: 'donor-id-123',
  email: 'donor@example.com',
  role: UserRole.DONOR,
};

export const mockRecipient: Partial<User> = {
  ...mockUser,
  id: 'recipient-id-123',
  email: 'recipient@example.com',
  role: UserRole.RECIPIENT,
};

export const mockAdmin: Partial<User> = {
  ...mockUser,
  id: 'admin-id-123',
  email: 'admin@example.com',
  role: UserRole.ADMIN,
};

export const mockUserProfile = {
  id: 'profile-id-123',
  userId: 'test-user-id-123',
  firstName: 'Test',
  lastName: 'User',
  displayName: 'Test User',
  avatar: null,
  bio: 'Test bio',
  organizationName: null,
  totalDonations: 0,
  totalClaims: 0,
  averageRating: 0,
  totalRatings: 0,
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01'),
};

export const mockUserWithProfile = {
  ...mockUser,
  profile: mockUserProfile,
  addresses: [],
};

