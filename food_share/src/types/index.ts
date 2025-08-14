// Re-export all types
export * from './auth';
export * from './user';
export * from './donations';
export * from './claims';
export * from './ratings';
export * from './notifications';
export * from './search';
export * from './social';
export * from './analytics';
export * from './gamification';
export * from './matching';
export * from './pickups';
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