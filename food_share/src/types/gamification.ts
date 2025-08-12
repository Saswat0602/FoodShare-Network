// Gamification component types

export interface Achievement {
  id: string;
  type: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: any;
}

export interface Badge {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: any;
}

export interface Analytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  averageRating: number;
  totalRatings: number;
  impactScore: number;
  totalAchievements: number;
  totalBadges: number;
  totalPoints: number;
  followersCount: number;
  followingCount: number;
  currentDonationStreak: number;
  longestDonationStreak: number;
  currentClaimStreak: number;
  longestClaimStreak: number;
  totalCarbonSaved: number;
  totalMoneySaved: number;
  totalPeopleHelped: number;
  recentDonations: number;
  recentClaims: number;
  recentRatings: number;
  profileCompleteness: number;
  monthlyStats: any;
}

export interface AchievementsBadgesProps {
  achievements: Achievement[];
  badges: Badge[];
  onAchievementPress?: (achievement: Achievement) => void;
  onBadgePress?: (badge: Badge) => void;
}

export interface AnalyticsDashboardProps {
  analytics: Analytics | null;
  onViewDetails?: () => void;
} 