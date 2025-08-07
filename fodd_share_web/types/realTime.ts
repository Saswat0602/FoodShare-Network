// Real-time data types for live updates and gamification

export interface RealTimeActivity {
  id: string;
  title: string;
  status: 'available' | 'completed' | 'scheduled' | 'in_progress' | 'expired' | 'cancelled';
  time: string;
  icon: string;
  type: 'donation' | 'pickup' | 'claim' | 'delivery';
  description?: string;
  userId?: string;
  donationId?: string;
  pickupId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RealTimeAnalytics {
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

export interface RealTimeAchievement {
  id: string;
  type: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: any;
}

export interface RealTimeBadge {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: any;
}

export interface RealTimeStreak {
  id: string;
  type: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate?: string;
  startDate: string;
}

export interface RealTimeImpactStat {
  id: string;
  date: string;
  donationsMade: number;
  donationsReceived: number;
  claimsMade: number;
  claimsReceived: number;
  volunteerHours: number;
  carbonSaved: number;
  moneySaved: number;
  peopleHelped: number;
} 