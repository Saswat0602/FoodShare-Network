// Re-export all types
export * from './auth';
export * from './user';
// Export specific types from donations to avoid conflicts
export type { 
  Donation,
  CreateDonationData,
  DonationStats,
  DonationResponse,
  FoodCategory
} from './donations';
// Export specific types from claims to avoid conflicts
export type { 
  Claim,
  ClaimStatus,
  CreateClaimData,
  UpdateClaimData,
  ClaimFilters,
  ClaimResponse,
  ClaimsListResponse,
  ClaimAcceptanceData,
  ClaimRejectionData
} from './claims';
export * from './ratings';
export * from './notifications';
export * from './search';
export * from './social';
// Export specific types from analytics to avoid conflicts
export type { 
  UserAnalytics,
  PersonalAnalytics,
  CommunityAnalytics,
  AnalyticsFilters,
  AnalyticsResponse,
  AnalyticsData
} from './analytics';
// Export specific types from gamification to avoid conflicts
export type { 
  GamificationStats,
  PointsSystem,
  LeaderboardEntry,
  Leaderboard
} from './gamification';
export * from './matching';
export * from './pickups';
export * from './reports';
export * from './navigation';

// Component Props Types
export interface AnalyticsDashboardProps {
  analytics: any;
  onViewDetails?: () => void;
}

export interface AchievementsBadgesProps {
  achievements: any[];
  badges: any[];
  onViewAll?: () => void;
  onAchievementPress?: (achievement: any) => void;
  onBadgePress?: (badge: any) => void;
}

// UI State type
export interface UIState {
  isLoading: boolean;
  error: string | null;
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: {
    enabled: boolean;
    sound: boolean;
    vibration: boolean;
  };
  modals: {
    camera: boolean;
    map: boolean;
    chat: boolean;
    rating: boolean;
    filter: boolean;
    settings: boolean;
  };
  errors: Record<string, string>;
}

// Theme type - re-export from styles
export type { Theme } from '../styles/theme'; 