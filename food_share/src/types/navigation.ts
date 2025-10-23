import { Address } from './donations';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
  Onboarding: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OTPVerification: { email: string };
  ResetPassword: { token: string };
};

export type MainTabParamList = {
  Home: undefined;
  Donations: undefined;
  Claims: undefined;
  Schedule: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  Dashboard: undefined;
  Search: undefined;
  Notifications: undefined;
  Settings: undefined;
  RecentActivity: undefined;
  Analytics: undefined;
  // Note: Achievements removed - gamification is now in ProfileScreen
};

export type DonationsStackParamList = {
  DonationsList: undefined;
  CreateDonation: { donationId?: string };
  DonationDetails: { donationId: string };
  EditDonation: { donationId: string };
};

export type ClaimsStackParamList = {
  ClaimsList: undefined;
  CreateClaim: { donationId: string };
  ClaimDetails: { claimId: string };
  EditClaim: { claimId: string };
  DonorClaimManagement: { claimId: string };
};

export type ScheduleStackParamList = {
  ScheduleList: undefined;
  ScheduleDetails: { date: string };
  CreateSchedule: undefined;
  EditSchedule: { scheduleId: string };
  ScheduleOverview: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Analytics: undefined;
  // Note: Achievements removed - gamification is now in ProfileScreen
  Social: undefined;
  ProfileMain: undefined;
};

export type SearchStackParamList = {
  Search: undefined;
  SearchResults: { query: string; filters?: Record<string, unknown> };
  AdvancedSearch: undefined;
};

export type SocialStackParamList = {
  SocialFeed: undefined;
  UserProfile: { userId: string };
  CreatePost: undefined;
  PostDetails: { postId: string };
  Followers: { userId: string };
  Following: { userId: string };
};

export type AnalyticsStackParamList = {
  Analytics: undefined;
  AnalyticsDetails: { type: string };
  ImpactReport: undefined;
  Trends: undefined;
  EnhancedAnalytics: undefined;
};

export type PickupsStackParamList = {
  PickupsList: undefined;
  PickupDetails: { pickupId: string };
  CreatePickup: { claimId: string };
  EditPickup: { pickupId: string };
};

export type RatingsStackParamList = {
  RatingsList: undefined;
  CreateRating: { targetId: string; targetType: string };
  RatingDetails: { ratingId: string };
  EditRating: { ratingId: string };
};

export type MatchingStackParamList = {
  SmartMatching: undefined;
  MatchDetails: { matchId: string };
  MatchPreferences: undefined;
  MatchingDashboard: undefined;
  MatchingInsights: undefined;
  MatchesTab: undefined;
  PersonalizedPreferences: undefined;
  Preferences: undefined;
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  PersonalInfo: undefined;
  Preferences: undefined;
  Verification: undefined;
  Complete: undefined;
  Features: undefined;
  RoleSelection: undefined;
};

// Navigation prop types
export type RootStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<RootStackParamList>;
export type AuthStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<AuthStackParamList>;
export type MainTabNavigationProp = import('@react-navigation/bottom-tabs').BottomTabNavigationProp<MainTabParamList>;
export type HomeStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<HomeStackParamList>;
export type DonationsStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<DonationsStackParamList>;
export type ClaimsStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<ClaimsStackParamList>;
export type ScheduleStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<ScheduleStackParamList>;
export type ProfileStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<ProfileStackParamList>;
export type SearchStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<SearchStackParamList>;
export type SocialStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<SocialStackParamList>;
export type AnalyticsStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<AnalyticsStackParamList>;
export type PickupsStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<PickupsStackParamList>;
export type RatingsStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<RatingsStackParamList>;
export type MatchingStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<MatchingStackParamList>;
export type OnboardingStackNavigationProp = import('@react-navigation/native-stack').NativeStackNavigationProp<OnboardingStackParamList>;

// Route prop types
export type RootStackRouteProp<T extends keyof RootStackParamList> = import('@react-navigation/native').RouteProp<RootStackParamList, T>;
export type AuthStackRouteProp<T extends keyof AuthStackParamList> = import('@react-navigation/native').RouteProp<AuthStackParamList, T>;
export type MainTabRouteProp<T extends keyof MainTabParamList> = import('@react-navigation/native').RouteProp<MainTabParamList, T>;
export type HomeStackRouteProp<T extends keyof HomeStackParamList> = import('@react-navigation/native').RouteProp<HomeStackParamList, T>;
export type DonationsStackRouteProp<T extends keyof DonationsStackParamList> = import('@react-navigation/native').RouteProp<DonationsStackParamList, T>;
export type ClaimsStackRouteProp<T extends keyof ClaimsStackParamList> = import('@react-navigation/native').RouteProp<ClaimsStackParamList, T>;
export type ScheduleStackRouteProp<T extends keyof ScheduleStackParamList> = import('@react-navigation/native').RouteProp<ScheduleStackParamList, T>;
export type ProfileStackRouteProp<T extends keyof ProfileStackParamList> = import('@react-navigation/native').RouteProp<ProfileStackParamList, T>;
export type SearchStackRouteProp<T extends keyof SearchStackParamList> = import('@react-navigation/native').RouteProp<SearchStackParamList, T>;
export type SocialStackRouteProp<T extends keyof SocialStackParamList> = import('@react-navigation/native').RouteProp<SocialStackParamList, T>;
export type AnalyticsStackRouteProp<T extends keyof AnalyticsStackParamList> = import('@react-navigation/native').RouteProp<AnalyticsStackParamList, T>;
export type PickupsStackRouteProp<T extends keyof PickupsStackParamList> = import('@react-navigation/native').RouteProp<PickupsStackParamList, T>;
export type RatingsStackRouteProp<T extends keyof RatingsStackParamList> = import('@react-navigation/native').RouteProp<RatingsStackParamList, T>;
export type MatchingStackRouteProp<T extends keyof MatchingStackParamList> = import('@react-navigation/native').RouteProp<MatchingStackParamList, T>;
export type OnboardingStackRouteProp<T extends keyof OnboardingStackParamList> = import('@react-navigation/native').RouteProp<OnboardingStackParamList, T>; 