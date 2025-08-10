import { Address, User } from './auth';
import { Donation } from './donations';
import { Claim } from './claims';

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OTPVerification: { email: string };
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  Features: undefined;
  RoleSelection: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Donations: undefined;
  Claims: undefined;
  Pickups: undefined;
  Ratings: undefined;
  Search: undefined;
  Social: undefined;
  Analytics: undefined;
  Matching: undefined;
  Schedule: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  Dashboard: undefined;
  RecentActivity: undefined;
  Notifications: undefined;
  Analytics: undefined;
  Achievements: undefined;
};

export type DonationsStackParamList = {
  DonationsList: undefined;
  DonationDetails: { donationId: string };
  CreateDonation: undefined;
  FilterScreen: undefined;
};

export type ScheduleStackParamList = {
  ScheduleOverview: undefined;
  ScheduleDetails: { sectionKey: string; sectionTitle: string; sectionIcon: string };
  PickupDetails: { pickupId: string };
  PickupWorkflow: { pickupId: string; step: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Verification: undefined;
};

export type ClaimsStackParamList = {
  ClaimsList: undefined;
  ClaimDetails: { claimId: string };
  CreateClaim: { donationId: string };
};

export type PickupStackParamList = {
  PickupList: undefined;
  PickupDetails: { pickupId: string };
};

export type RatingsStackParamList = {
  RatingsList: undefined;
  CreateRating: { toUserId?: string; donationId?: string; claimId?: string; type?: string };
  RatingDetails: { ratingId: string };
  FlagRating: { ratingId: string };
};

export type SearchStackParamList = {
  Search: undefined;
  SearchFilters: undefined;
  SearchResults: { results: Array<Donation | Claim | User> };
};

export type SocialStackParamList = {
  SocialFeed: undefined;
  UserProfile: { userId: string };
  ActivityDetails: { activityId: string };
  SocialSettings: undefined;
  DiscoverUsers: undefined;
};

export type AnalyticsStackParamList = {
  EnhancedAnalytics: undefined;
  AnalyticsSettings: undefined;
  AnalyticsReport: { reportId: string };
};

export type MatchingStackParamList = {
  SmartMatching: undefined;
  MatchingSettings: undefined;
  MatchingPreferences: undefined;
  AvailabilityAlerts: undefined;
  MatchingInsights: undefined;
};

export type ModalStackParamList = {
  Chat: { userId: string };
  Map: { locations: Address[] };
  Camera: { onCapture: (photo: string) => void };
  Rating: { userId: string; donationId?: string };
}; 