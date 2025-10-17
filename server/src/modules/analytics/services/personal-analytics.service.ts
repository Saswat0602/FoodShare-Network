import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class PersonalAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getPersonalAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: true,
        claims: true,
        givenRatings: true,
        receivedRatings: true,
        achievements: true,
        badges: true,
        streaks: true,
        impactStats: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const analytics = {
      overview: {
        totalDonations: user.donations.length,
        totalClaims: user.claims.length,
        totalRatings: user.givenRatings.length,
        totalAchievements: user.achievements.length,
        totalBadges: user.badges.length,
        currentStreak: user.streaks[0]?.currentStreak || 0,
        totalImpact: user.impactStats.reduce(
          (sum, stat) =>
            sum + stat.carbonSaved + stat.moneySaved + stat.peopleHelped,
          0,
        ),
      },
      recentActivity: await this.getRecentActivity(userId),
      trends: await this.getPersonalTrends(userId),
      achievements: await this.getPersonalAchievements(userId),
      impact: await this.getPersonalImpact(userId),
    };

    return analytics;
  }

  async getPersonalImpact(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: {
          include: {
            claims: true,
          },
        },
        claims: true,
        impactStats: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const impact = {
      totalFoodSaved: user.donations.reduce((sum, donation) => {
        const claimedQuantity = donation.claims.reduce(
          (qty, claim) => qty + (claim.confirmedQuantity || 0),
          0,
        );
        return sum + claimedQuantity;
      }, 0),
      totalPeopleHelped: user.donations.reduce(
        (sum, donation) => sum + donation.claims.length,
        0,
      ),
      carbonFootprintReduced: this.calculateCarbonFootprint(user.donations),
      impactStats: user.impactStats,
      impactHistory: await this.getImpactHistory(userId),
      impactRanking: await this.getImpactRanking(userId),
    };

    return impact;
  }

  async getPersonalTrends(userId: string) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const donations = await this.prisma.donation.findMany({
      where: {
        donorId: userId,
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: { createdAt: 'asc' },
    });

    const claims = await this.prisma.claim.findMany({
      where: {
        claimantId: userId,
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: { createdAt: 'asc' },
    });

    const trends = {
      donationTrend: this.calculateTrend(donations, 'createdAt'),
      claimTrend: this.calculateTrend(claims, 'createdAt'),
      categoryTrend: this.calculateCategoryTrend(donations),
      activityTrend: this.calculateActivityTrend(userId, thirtyDaysAgo),
    };

    return trends;
  }

  async getPersonalAchievements(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        achievements: {
          orderBy: { createdAt: 'desc' },
        },
        badges: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const achievements = {
      totalAchievements: user.achievements.length,
      totalBadges: user.badges.length,
      recentAchievements: user.achievements.slice(0, 5),
      recentBadges: user.badges.slice(0, 5),
      achievementProgress: await this.getAchievementProgress(userId),
      nextMilestones: await this.getNextMilestones(userId),
    };

    return achievements;
  }

  async getPersonalStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: {
          include: {
            claims: true,
            ratings: true,
          },
        },
        claims: {
          include: {
            donation: {
              include: {
                donor: true,
              },
            },
          },
        },
        givenRatings: true,
        receivedRatings: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const stats = {
      donationStats: {
        totalDonations: user.donations.length,
        activeDonations: user.donations.filter((d) => d.status === 'ACTIVE')
          .length,
        totalQuantity: user.donations.reduce((sum, d) => sum + d.quantity, 0),
        averageRating: this.calculateAverageRating(
          user.donations.flatMap((d) => d.ratings),
        ),
        successRate: this.calculateSuccessRate(user.donations),
      },
      claimStats: {
        totalClaims: user.claims.length,
        successfulClaims: user.claims.filter((c) => c.status === 'COMPLETED')
          .length,
        totalQuantity: user.claims.reduce(
          (sum, c) => sum + (c.confirmedQuantity || 0),
          0,
        ),
        averageResponseTime: this.calculateAverageResponseTime(user.claims),
      },
      ratingStats: {
        givenRatings: user.givenRatings.length,
        receivedRatings: user.receivedRatings.length,
        averageGivenRating: this.calculateAverageRating(user.givenRatings),
        averageReceivedRating: this.calculateAverageRating(
          user.receivedRatings,
        ),
      },
      activityStats: {
        totalActivity: user.donations.length + user.claims.length,
        activityFrequency: this.calculateActivityFrequency(userId),
        mostActiveDay: await this.getMostActiveDay(userId),
        mostActiveHour: await this.getMostActiveHour(userId),
      },
    };

    return stats;
  }

  async getPersonalActivityHistory(userId: string) {
    const activities = await this.prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const groupedActivities = this.groupActivitiesByDate(activities);

    return {
      activities: groupedActivities,
      totalActivities: activities.length,
      activityTypes: this.getActivityTypes(activities),
    };
  }

  async getPersonalMonthlyReports(userId: string) {
    const reports = await this.prisma.report.findMany({
      where: {
        reporterId: userId,
        type: 'OTHER', // Using a valid ReportType value
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      reports,
      totalReports: reports.length,
    };
  }

  // Helper methods
  private async getRecentActivity(userId: string) {
    const recentActivity = await this.prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return recentActivity;
  }

  private calculateCarbonFootprint(donations: any[]): number {
    // Simplified carbon footprint calculation
    // In a real implementation, this would use more sophisticated calculations
    return donations.reduce((sum, donation) => {
      const claimedQuantity = donation.claims.reduce(
        (qty: number, claim: any) => qty + (claim.confirmedQuantity || 0),
        0,
      );
      return sum + claimedQuantity * 0.5; // 0.5 kg CO2 per kg of food saved
    }, 0);
  }

  private async getImpactHistory(userId: string) {
    const impactStats = await this.prisma.impactStat.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return impactStats;
  }

  private async getImpactRanking(userId: string) {
    // Get user's impact ranking among all users
    const allUsers = await this.prisma.user.findMany({
      include: {
        impactStats: true,
      },
    });

    const userImpact =
      allUsers
        .find((u) => u.id === userId)
        ?.impactStats.reduce(
          (sum, stat) =>
            sum + stat.carbonSaved + stat.moneySaved + stat.peopleHelped,
          0,
        ) || 0;
    const ranking =
      allUsers
        .map((u) => ({
          userId: u.id,
          impact: u.impactStats.reduce(
            (sum, stat) =>
              sum + stat.carbonSaved + stat.moneySaved + stat.peopleHelped,
            0,
          ),
        }))
        .sort((a, b) => b.impact - a.impact)
        .findIndex((u) => u.userId === userId) + 1;

    return {
      ranking,
      totalUsers: allUsers.length,
      percentile: ((allUsers.length - ranking) / allUsers.length) * 100,
    };
  }

  private calculateTrend(data: any[], dateField: string) {
    // Calculate trend over time
    const grouped = data.reduce((acc, item) => {
      const date = new Date(item[dateField]).toDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(grouped).map(([date, count]) => ({
      date,
      count,
    }));
  }

  private calculateCategoryTrend(donations: any[]) {
    const categoryCount = donations.reduce((acc, donation) => {
      acc[donation.category] = (acc[donation.category] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
    }));
  }

  private async calculateActivityTrend(userId: string, since: Date) {
    const activities = await this.prisma.activityLog.findMany({
      where: {
        userId,
        createdAt: { gte: since },
      },
      orderBy: { createdAt: 'asc' },
    });

    return this.calculateTrend(activities, 'createdAt');
  }

  private async getAchievementProgress(userId: string) {
    // Get progress towards various achievements
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: true,
        claims: true,
        achievements: true,
      },
    });

    if (!user) return [];

    const progress = [
      {
        type: 'DONATION_MILESTONE',
        current: user.donations.length,
        target: 10,
        progress: Math.min((user.donations.length / 10) * 100, 100),
      },
      {
        type: 'CLAIM_MILESTONE',
        current: user.claims.length,
        target: 5,
        progress: Math.min((user.claims.length / 5) * 100, 100),
      },
    ];

    return progress;
  }

  private async getNextMilestones(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: true,
        claims: true,
      },
    });

    if (!user) return [];

    const milestones = [
      {
        type: 'DONATION_MILESTONE',
        current: user.donations.length,
        next: Math.ceil(user.donations.length / 10) * 10,
        remaining:
          Math.ceil(user.donations.length / 10) * 10 - user.donations.length,
      },
      {
        type: 'CLAIM_MILESTONE',
        current: user.claims.length,
        next: Math.ceil(user.claims.length / 5) * 5,
        remaining: Math.ceil(user.claims.length / 5) * 5 - user.claims.length,
      },
    ];

    return milestones;
  }

  private calculateAverageRating(ratings: any[]): number {
    if (!ratings.length) return 0;
    const totalRating = ratings.reduce((sum, rating) => sum + rating.score, 0);
    return totalRating / ratings.length;
  }

  private calculateSuccessRate(donations: any[]): number {
    if (!donations.length) return 0;
    const successfulDonations = donations.filter((d) =>
      d.claims.some((c: any) => c.status === 'COMPLETED'),
    ).length;
    return (successfulDonations / donations.length) * 100;
  }

  private calculateAverageResponseTime(claims: any[]): number {
    if (!claims.length) return 0;
    const responseTimes = claims
      .filter((c) => c.confirmedAt)
      .map(
        (c) =>
          new Date(c.confirmedAt).getTime() - new Date(c.createdAt).getTime(),
      );

    if (!responseTimes.length) return 0;
    return (
      responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
    );
  }

  private async calculateActivityFrequency(userId: string): Promise<number> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activities = await this.prisma.activityLog.count({
      where: {
        userId,
        createdAt: { gte: thirtyDaysAgo },
      },
    });

    return activities / 30; // activities per day
  }

  private async getMostActiveDay(userId: string): Promise<string> {
    const activities = await this.prisma.activityLog.findMany({
      where: { userId },
      select: { createdAt: true },
    });

    const dayCount = activities.reduce(
      (acc, activity) => {
        const day = new Date(activity.createdAt).toLocaleDateString('en-US', {
          weekday: 'long',
        });
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return (
      Object.entries(dayCount).sort(([, a], [, b]) => b - a)[0]?.[0] ||
      'Unknown'
    );
  }

  private async getMostActiveHour(userId: string): Promise<number> {
    const activities = await this.prisma.activityLog.findMany({
      where: { userId },
      select: { createdAt: true },
    });

    const hourCount = activities.reduce(
      (acc, activity) => {
        const hour = new Date(activity.createdAt).getHours();
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
      },
      {} as Record<number, number>,
    );

    return parseInt(
      Object.entries(hourCount).sort(([, a], [, b]) => b - a)[0]?.[0] || '0',
    );
  }

  private groupActivitiesByDate(activities: any[]) {
    return activities.reduce((acc, activity) => {
      const date = new Date(activity.createdAt).toDateString();
      if (!acc[date]) acc[date] = [];
      acc[date].push(activity);
      return acc;
    }, {});
  }

  private getActivityTypes(activities: any[]) {
    const types = activities.reduce((acc, activity) => {
      acc[activity.action] = (acc[activity.action] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(types).map(([type, count]) => ({
      type,
      count,
    }));
  }
}
