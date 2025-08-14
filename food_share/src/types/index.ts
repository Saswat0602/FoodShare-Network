// Re-export all types
export * from './auth';
export * from './user';
// Don't re-export donations and claims as they're already in user
export * from './ratings';
export * from './notifications';
export * from './search';
export * from './social';
// Don't re-export analytics as it's already in user
// Don't re-export gamification as it's already in user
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
  theme: 'light' | 'dark';
  language: string;
  notifications: {
    enabled: boolean;
    sound: boolean;
    vibration: boolean;
  };
}

// Theme type
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textPrimary: string;
    textSecondary: string;
    textHint: string;
    onPrimary: string;
    onSecondary: string;
    error: string;
    success: string;
    warning: string;
    info: string;
    border: string;
    divider: string;
    disabled: string;
    card: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    h1: {
      fontSize: number;
      fontWeight: string;
    };
    h2: {
      fontSize: number;
      fontWeight: string;
    };
    h3: {
      fontSize: number;
      fontWeight: string;
    };
    h4: {
      fontSize: number;
      fontWeight: string;
    };
    body: {
      fontSize: number;
      fontWeight: string;
    };
    caption: {
      fontSize: number;
      fontWeight: string;
    };
    button: {
      fontSize: number;
      fontWeight: string;
    };
  };
} 