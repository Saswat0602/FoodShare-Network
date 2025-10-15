/**
 * Mock Mail Service for testing
 */
export const createMockMailService = () => ({
  sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
  sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
  sendDonationCreatedEmail: jest.fn().mockResolvedValue(undefined),
  sendDonationClaimedEmail: jest.fn().mockResolvedValue(undefined),
  sendPickupReminderEmail: jest.fn().mockResolvedValue(undefined),
  sendWeeklySummaryEmail: jest.fn().mockResolvedValue(undefined),
  sendAchievementUnlockedEmail: jest.fn().mockResolvedValue(undefined),
  sendMail: jest.fn().mockResolvedValue(undefined),
  testConnection: jest.fn().mockResolvedValue(true),
});

