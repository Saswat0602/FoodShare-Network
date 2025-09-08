import { User, UserProfile, ImpactStat } from '@prisma/client';

export interface ProfileCompletenessResult {
  completeness: number;
  missingFields: string[];
  completedFields: string[];
}

export interface MonthlyStats {
  [month: string]: {
    donationsMade: number;
    donationsReceived: number;
    claimsMade: number;
    claimsReceived: number;
    volunteerHours: number;
    carbonSaved: number;
    moneySaved: number;
    peopleHelped: number;
  };
}

export class ProfileHelper {
  /**
   * Calculate profile completeness percentage
   */
  static calculateProfileCompleteness(
    user: User & { profile?: UserProfile; addresses?: any[] },
  ): ProfileCompletenessResult {
    const profile = user.profile;
    if (!profile) {
      return {
        completeness: 0,
        missingFields: ['profile'],
        completedFields: [],
      };
    }

    const fields = [
      { name: 'firstName', value: profile.firstName },
      { name: 'lastName', value: profile.lastName },
      { name: 'bio', value: profile.bio },
      { name: 'avatar', value: profile.avatar },
      { name: 'email', value: user.email },
      { name: 'phone', value: user.phone },
      { name: 'organizationName', value: profile.organizationName },
      { name: 'address', value: (user.addresses?.length || 0) > 0 },
    ];

    const completedFields = fields
      .filter((field) => field.value)
      .map((field) => field.name);
    const missingFields = fields
      .filter((field) => !field.value)
      .map((field) => field.name);
    const completeness = Math.round(
      (completedFields.length / fields.length) * 100,
    );

    return {
      completeness,
      missingFields,
      completedFields,
    };
  }

  /**
   * Calculate monthly statistics from impact stats
   */
  static calculateMonthlyStats(impactStats: ImpactStat[]): MonthlyStats {
    const monthlyData: MonthlyStats = {};

    impactStats.forEach((stat) => {
      const month = stat.date.toISOString().slice(0, 7); // YYYY-MM format
      if (!monthlyData[month]) {
        monthlyData[month] = {
          donationsMade: 0,
          donationsReceived: 0,
          claimsMade: 0,
          claimsReceived: 0,
          volunteerHours: 0,
          carbonSaved: 0,
          moneySaved: 0,
          peopleHelped: 0,
        };
      }

      monthlyData[month].donationsMade += stat.donationsMade;
      monthlyData[month].donationsReceived += stat.donationsReceived;
      monthlyData[month].claimsMade += stat.claimsMade;
      monthlyData[month].claimsReceived += stat.claimsReceived;
      monthlyData[month].volunteerHours += stat.volunteerHours;
      monthlyData[month].carbonSaved += stat.carbonSaved;
      monthlyData[month].moneySaved += stat.moneySaved;
      monthlyData[month].peopleHelped += stat.peopleHelped;
    });

    return monthlyData;
  }

  /**
   * Calculate user analytics summary
   */
  static calculateUserAnalytics(user: any) {
    return {
      // Basic stats - Use REAL data from database, not profile dummy data
      totalDonations: user.donations?.length || 0, // Real count from donations table
      totalClaims: user.claims?.length || 0, // Real count from claims table
      totalVolunteerHours: user.profile?.totalVolunteerHours || 0,
      averageRating: user.profile?.averageRating || 0,
      totalRatings: user.profile?.totalRatings || 0,
      impactScore: user.profile?.impactScore || 0,

      // Achievement stats
      totalAchievements: user.achievements?.length || 0,
      totalBadges: user.badges?.length || 0,
      totalPoints:
        user.achievements?.reduce(
          (sum: number, achievement: any) => sum + achievement.points,
          0,
        ) || 0,

      // Social stats
      followersCount: user.followers?.length || 0,
      followingCount: user.following?.length || 0,

      // Streak stats
      currentDonationStreak:
        user.streaks?.find((s: any) => s.type === 'donation')?.currentStreak ||
        0,
      longestDonationStreak:
        user.streaks?.find((s: any) => s.type === 'donation')?.longestStreak ||
        0,
      currentClaimStreak:
        user.streaks?.find((s: any) => s.type === 'claim')?.currentStreak || 0,
      longestClaimStreak:
        user.streaks?.find((s: any) => s.type === 'claim')?.longestStreak || 0,

      // Impact stats
      totalCarbonSaved:
        user.impactStats?.reduce(
          (sum: number, stat: any) => sum + stat.carbonSaved,
          0,
        ) || 0,
      totalMoneySaved:
        user.impactStats?.reduce(
          (sum: number, stat: any) => sum + stat.moneySaved,
          0,
        ) || 0,
      totalPeopleHelped:
        user.impactStats?.reduce(
          (sum: number, stat: any) => sum + stat.peopleHelped,
          0,
        ) || 0,

      // Recent activity
      recentDonations: user.donations?.length || 0,
      recentClaims: user.claims?.length || 0,
      recentRatings: user.givenRatings?.length || 0,

      // Profile completeness
      profileCompleteness: this.calculateProfileCompleteness(user).completeness,

      // Monthly trends
      monthlyStats: this.calculateMonthlyStats(user.impactStats || []),
    };
  }
}
