import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class RealTimeAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getRealTimeAnalytics() {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const analytics = {
      currentActivity: await this.getCurrentActivity(oneHourAgo),
      liveStats: await this.getLiveStats(),
      activeUsers: await this.getActiveUsers(oneHourAgo),
      recentActivity: await this.getRecentActivity(oneDayAgo),
      systemHealth: await this.getSystemHealth(),
    };

    return analytics;
  }

  async getLiveActivity() {
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);

    const liveActivity = {
      donations: await this.getLiveDonations(thirtyMinutesAgo),
      claims: await this.getLiveClaims(thirtyMinutesAgo),
      ratings: await this.getLiveRatings(thirtyMinutesAgo),
      users: await this.getLiveUsers(thirtyMinutesAgo),
      notifications: await this.getLiveNotifications(thirtyMinutesAgo),
    };

    return liveActivity;
  }

  private async getCurrentActivity(since: Date) {
    const [donations, claims, ratings, users] = await Promise.all([
      this.prisma.donation.count({ where: { createdAt: { gte: since } } }),
      this.prisma.claim.count({ where: { createdAt: { gte: since } } }),
      this.prisma.rating.count({ where: { createdAt: { gte: since } } }),
      this.prisma.user.count({ where: { createdAt: { gte: since } } }),
    ]);

    return {
      donations,
      claims,
      ratings,
      users,
      totalActivity: donations + claims + ratings + users,
    };
  }

  private async getLiveStats() {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [hourlyStats, dailyStats, weeklyStats] = await Promise.all([
      this.getTimeBasedStats(oneHourAgo, now),
      this.getTimeBasedStats(oneDayAgo, now),
      this.getTimeBasedStats(
        new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        now,
      ),
    ]);

    return {
      hourly: hourlyStats,
      daily: dailyStats,
      weekly: weeklyStats,
      currentTime: now,
    };
  }

  private async getActiveUsers(since: Date) {
    const activeUsers = await this.prisma.user.findMany({
      where: {
        OR: [
          { donations: { some: { createdAt: { gte: since } } } },
          { claims: { some: { createdAt: { gte: since } } } },
          { givenRatings: { some: { createdAt: { gte: since } } } },
          { receivedRatings: { some: { createdAt: { gte: since } } } },
        ],
      },
      include: {
        profile: true,
        donations: {
          where: { createdAt: { gte: since } },
        },
        claims: {
          where: { createdAt: { gte: since } },
        },
      },
      take: 20,
    });

    return activeUsers.map((user) => ({
      ...user,
      activityCount: user.donations.length + user.claims.length,
    }));
  }

  private async getRecentActivity(since: Date) {
    const recentActivity = await this.prisma.activityLog.findMany({
      where: { createdAt: { gte: since } },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return {
      activities: recentActivity,
      totalActivities: recentActivity.length,
      activityTypes: this.getActivityTypeBreakdown(recentActivity),
    };
  }

  private async getSystemHealth() {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const [totalUsers, activeUsers, totalDonations, activeDonations] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { lastLoginAt: { gte: oneHourAgo } } }),
        this.prisma.donation.count(),
        this.prisma.donation.count({ where: { status: 'ACTIVE' } }),
      ]);

    const responseTime = await this.measureResponseTime();
    const errorRate = await this.getErrorRate(oneHourAgo);

    return {
      totalUsers,
      activeUsers,
      totalDonations,
      activeDonations,
      responseTime,
      errorRate,
      uptime: this.calculateUptime(),
      systemStatus: this.getSystemStatus(responseTime, errorRate),
    };
  }

  private async getLiveDonations(since: Date) {
    return this.prisma.donation.findMany({
      where: { createdAt: { gte: since } },
      include: {
        donor: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getLiveClaims(since: Date) {
    return this.prisma.claim.findMany({
      where: { createdAt: { gte: since } },
      include: {
        claimant: {
          include: {
            profile: true,
          },
        },
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getLiveRatings(since: Date) {
    return this.prisma.rating.findMany({
      where: { createdAt: { gte: since } },
      include: {
        fromUser: {
          include: {
            profile: true,
          },
        },
        toUser: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getLiveUsers(since: Date) {
    return this.prisma.user.findMany({
      where: { createdAt: { gte: since } },
      include: {
        profile: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getLiveNotifications(since: Date) {
    return this.prisma.notification.findMany({
      where: { createdAt: { gte: since } },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getTimeBasedStats(since: Date, until: Date) {
    const [donations, claims, ratings, users] = await Promise.all([
      this.prisma.donation.count({
        where: { createdAt: { gte: since, lte: until } },
      }),
      this.prisma.claim.count({
        where: { createdAt: { gte: since, lte: until } },
      }),
      this.prisma.rating.count({
        where: { createdAt: { gte: since, lte: until } },
      }),
      this.prisma.user.count({
        where: { createdAt: { gte: since, lte: until } },
      }),
    ]);

    return {
      donations,
      claims,
      ratings,
      users,
      totalActivity: donations + claims + ratings + users,
    };
  }

  private getActivityTypeBreakdown(activities: any[]) {
    const breakdown = activities.reduce((acc, activity) => {
      acc[activity.action] = (acc[activity.action] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(breakdown).map(([type, count]) => ({
      type,
      count,
    }));
  }

  private async measureResponseTime(): Promise<number> {
    // Simulate response time measurement
    // In a real implementation, this would measure actual API response times
    const start = Date.now();
    await this.prisma.user.count();
    const end = Date.now();
    return end - start;
  }

  private async getErrorRate(since: Date): Promise<number> {
    // Simulate error rate calculation
    // In a real implementation, this would count actual errors from logs
    const totalRequests = await this.prisma.activityLog.count({
      where: { createdAt: { gte: since } },
    });
    const errorRequests = await this.prisma.activityLog.count({
      where: {
        createdAt: { gte: since },
        action: { contains: 'error' },
      },
    });

    return totalRequests > 0 ? (errorRequests / totalRequests) * 100 : 0;
  }

  private calculateUptime(): number {
    // Simulate uptime calculation
    // In a real implementation, this would be calculated from system start time
    return 99.9; // 99.9% uptime
  }

  private getSystemStatus(responseTime: number, errorRate: number): string {
    if (responseTime < 100 && errorRate < 1) return 'excellent';
    if (responseTime < 500 && errorRate < 5) return 'good';
    if (responseTime < 1000 && errorRate < 10) return 'fair';
    return 'poor';
  }
}
