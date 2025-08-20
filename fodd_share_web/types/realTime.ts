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
  monthlyStats: {
    month: string;
    donations: number;
    claims: number;
    volunteerHours: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  };
}

export interface RealTimeAchievement {
  id: string;
  type: string;
  title: string;
  description: string;
  icon?: string;
  points: number;
  unlockedAt: string;
  metadata?: Record<string, unknown>;
}

export interface RealTimeBadge {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
  metadata?: Record<string, unknown>;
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

// API Response types for real-time service
export interface RealTimeDonationResponse {
  id: string;
  title: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimResponse {
  id: string;
  donationId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  donation?: {
    title: string;
  };
  claimant?: {
    profile?: {
      firstName?: string;
    };
  };
}

export interface PickupResponse {
  id: string;
  status: string;
  assignedAt: string;
  createdAt: string;
  updatedAt: string;
  claim?: {
    donation?: {
      title: string;
    };
  };
  volunteer?: {
    profile?: {
      firstName?: string;
    };
  };
} 