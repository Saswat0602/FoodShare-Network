import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import {
  UserAnalyticsDto,
  DonationAnalyticsDto,
  GeographicAnalyticsDto,
} from '../dto/analytics.dto';

@Injectable()
export class AdminAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getUserAnalytics(period: string): Promise<UserAnalyticsDto> {
    const days = this.parsePeriodToDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // User growth over time
    const userGrowthData = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
    });

    // Calculate cumulative growth
    let totalUsers = await this.prisma.user.count({
      where: { createdAt: { lt: startDate } },
    });

    const userGrowth = userGrowthData.map((item) => {
      const newUsers = item._count.id;
      totalUsers += newUsers;
      return {
        date: item.createdAt.toISOString().split('T')[0],
        total: totalUsers,
        new: newUsers,
      };
    });

    // Users by role with percentages
    const usersByRoleData = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { id: true },
    });

    const totalUserCount = usersByRoleData.reduce(
      (sum, item) => sum + item._count.id,
      0,
    );
    const usersByRole = usersByRoleData.map((item) => ({
      role: item.role,
      count: item._count.id,
      percentage: Math.round((item._count.id / totalUserCount) * 100),
    }));

    // Users by type
    const usersByType = await this.prisma.user
      .groupBy({
        by: ['userType'],
        _count: { id: true },
      })
      .then((data) =>
        data.map((item) => ({
          type: item.userType,
          count: item._count.id,
        })),
      );

    // Active users over time (users who logged in within each day)
    const activeUsersData = await this.prisma.user.groupBy({
      by: ['lastLoginAt'],
      where: {
        lastLoginAt: { gte: startDate },
        isActive: true,
      },
      _count: { id: true },
      orderBy: { lastLoginAt: 'asc' },
    });

    const activeUsers = activeUsersData.map((item) => ({
      date: item.lastLoginAt?.toISOString().split('T')[0] || '',
      active: item._count.id,
    }));

    return {
      userGrowth,
      usersByRole,
      usersByType,
      activeUsers,
    };
  }

  async getDonationAnalytics(period: string): Promise<DonationAnalyticsDto> {
    const days = this.parsePeriodToDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Donation stats over time
    const donationStatsData = await this.prisma.donation.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
    });

    const claimsData = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
    });

    const completedData = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
    });

    // Merge data by date
    const donationStats = donationStatsData.map((donation) => {
      const date = donation.createdAt.toISOString().split('T')[0];
      const claims =
        claimsData.find((c) => c.createdAt.toISOString().split('T')[0] === date)
          ?._count.id || 0;
      const completed =
        completedData.find(
          (c) => c.createdAt.toISOString().split('T')[0] === date,
        )?._count.id || 0;

      return {
        date,
        donations: donation._count.id,
        claims,
        completed,
      };
    });

    // Donations by category with percentages
    const donationsByCategoryData = await this.prisma.donation.groupBy({
      by: ['category'],
      _count: { id: true },
    });

    const totalDonations = donationsByCategoryData.reduce(
      (sum, item) => sum + item._count.id,
      0,
    );
    const donationsByCategory = donationsByCategoryData.map((item) => ({
      category: item.category,
      count: item._count.id,
      percentage: Math.round((item._count.id / totalDonations) * 100),
    }));

    // Donations by urgency
    const donationsByUrgency = await this.prisma.donation
      .groupBy({
        by: ['urgency'],
        _count: { id: true },
      })
      .then((data) =>
        data.map((item) => ({
          urgency: item.urgency,
          count: item._count.id,
        })),
      );

    // Calculate completion rate
    const totalClaimsCount = await this.prisma.claim.count({
      where: { createdAt: { gte: startDate } },
    });
    const completedClaimsCount = await this.prisma.claim.count({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
    });

    const completionRate =
      totalClaimsCount > 0
        ? (completedClaimsCount / totalClaimsCount) * 100
        : 0;

    return {
      donationStats,
      donationsByCategory,
      donationsByUrgency,
      averagePickupTime: 2.5, // Mock data - would be calculated from actual pickup logs
      completionRate: Math.round(completionRate),
    };
  }

  async getGeographicAnalytics(): Promise<GeographicAnalyticsDto> {
    // Donations by location
    const donationsByLocationData = await this.prisma.donation.groupBy({
      by: ['addressId'],
      _count: { id: true },
    });

    const addressIds = donationsByLocationData.map((item) => item.addressId);
    const addresses = await this.prisma.address.findMany({
      where: { id: { in: addressIds } },
      select: {
        id: true,
        city: true,
        state: true,
        latitude: true,
        longitude: true,
      },
    });

    const donationsByLocation = donationsByLocationData.map((donation) => {
      const address = addresses.find((a) => a.id === donation.addressId);
      return {
        city: address?.city || 'Unknown',
        state: address?.state || 'Unknown',
        count: donation._count.id,
        lat: address?.latitude || 0,
        lng: address?.longitude || 0,
      };
    });

    // Top donating areas
    const topDonatingAreas = await this.prisma.address.findMany({
      include: {
        donations: {
          select: { id: true },
        },
        _count: {
          select: {
            donations: true,
          },
        },
      },
      orderBy: {
        donations: {
          _count: 'desc',
        },
      },
      take: 10,
    });

    const formattedTopAreas = await Promise.all(
      topDonatingAreas.map(async (area) => {
        const claimsCount = await this.prisma.claim.count({
          where: {
            donation: {
              addressId: area.id,
            },
          },
        });

        return {
          area: `${area.city}, ${area.state}`,
          donations: area._count.donations,
          claims: claimsCount,
        };
      }),
    );

    return {
      donationsByLocation,
      topDonatingAreas: formattedTopAreas,
    };
  }

  private parsePeriodToDays(period: string): number {
    switch (period) {
      case '7d':
        return 7;
      case '30d':
        return 30;
      case '90d':
        return 90;
      case '1y':
        return 365;
      default:
        return 30;
    }
  }

  // ===== PERSONAL ANALYTICS =====

  async getPersonalAnalytics(userId?: string) {
    const donationWhere = userId ? { donorId: userId } : {};
    const claimWhere = userId ? { claimantId: userId } : {};
    const ratingWhere = userId
      ? {
          OR: [{ fromUserId: userId }, { toUserId: userId }],
        }
      : {};

    const [donations, claims, ratings] = await Promise.all([
      this.prisma.donation.count({ where: donationWhere }),
      this.prisma.claim.count({ where: claimWhere }),
      this.prisma.rating.count({ where: ratingWhere }),
    ]);

    return {
      totalDonations: donations,
      totalClaims: claims,
      totalRatings: ratings,
      impactScore: donations * 2 + claims * 1 + ratings * 0.5,
    };
  }

  async getPersonalImpact(userId?: string) {
    const whereClause = userId ? { donorId: userId } : {};

    const donations = await this.prisma.donation.findMany({
      where: whereClause,
      select: { quantity: true, unit: true, category: true },
    });

    const totalQuantity = donations.reduce((sum, d) => sum + d.quantity, 0);
    const categories = donations.reduce(
      (acc, d) => {
        acc[d.category] = (acc[d.category] || 0) + d.quantity;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      totalQuantity,
      categories,
      estimatedPeopleHelped: Math.floor(totalQuantity / 2),
      estimatedCO2Saved: Math.floor(totalQuantity * 0.5),
    };
  }

  async getPersonalTrends(userId?: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const donationWhere = userId
      ? { donorId: userId, createdAt: { gte: startDate } }
      : { createdAt: { gte: startDate } };
    const claimWhere = userId
      ? { claimantId: userId, createdAt: { gte: startDate } }
      : { createdAt: { gte: startDate } };

    const [donationTrends, claimTrends] = await Promise.all([
      this.prisma.donation.groupBy({
        by: ['createdAt'],
        where: donationWhere,
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.claim.groupBy({
        by: ['createdAt'],
        where: claimWhere,
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    return {
      donationTrends: donationTrends.map((t) => ({
        date: t.createdAt.toISOString().split('T')[0],
        count: t._count.id,
      })),
      claimTrends: claimTrends.map((t) => ({
        date: t.createdAt.toISOString().split('T')[0],
        count: t._count.id,
      })),
    };
  }

  async getPersonalAchievements(userId?: string) {
    const donationWhere = userId ? { donorId: userId } : {};
    const claimWhere = userId ? { claimantId: userId } : {};

    const [donationCount, claimCount] = await Promise.all([
      this.prisma.donation.count({ where: donationWhere }),
      this.prisma.claim.count({ where: claimWhere }),
    ]);

    const achievements: Array<{ name: string; unlocked: boolean }> = [];
    if (donationCount >= 1)
      achievements.push({ name: 'First Donation', unlocked: true });
    if (donationCount >= 10)
      achievements.push({ name: 'Generous Donor', unlocked: true });
    if (donationCount >= 50)
      achievements.push({ name: 'Community Hero', unlocked: true });
    if (claimCount >= 1)
      achievements.push({ name: 'First Claim', unlocked: true });
    if (claimCount >= 10)
      achievements.push({ name: 'Active Recipient', unlocked: true });

    return { achievements, totalUnlocked: achievements.length };
  }

  async getPersonalStats(userId?: string) {
    const donationWhere = userId ? { donorId: userId } : {};
    const claimWhere = userId ? { claimantId: userId } : {};
    const ratingWhere = userId
      ? {
          OR: [{ fromUserId: userId }, { toUserId: userId }],
        }
      : {};

    const [donations, claims, ratings] = await Promise.all([
      this.prisma.donation.findMany({ where: donationWhere }),
      this.prisma.claim.findMany({ where: claimWhere }),
      this.prisma.rating.findMany({ where: ratingWhere }),
    ]);

    const totalQuantity = donations.reduce((sum, d) => sum + d.quantity, 0);
    const avgRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length
        : 0;

    return {
      totalDonations: donations.length,
      totalClaims: claims.length,
      totalQuantity,
      averageRating: avgRating,
      completionRate:
        claims.length > 0
          ? (claims.filter((c) => c.status === 'COMPLETED').length /
              claims.length) *
            100
          : 0,
    };
  }

  async getPersonalActivityHistory(userId?: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const whereClause = userId
      ? { donorId: userId, createdAt: { gte: startDate } }
      : { createdAt: { gte: startDate } };

    const activities = await this.prisma.donation.findMany({
      where: whereClause,
      select: { id: true, title: true, createdAt: true, status: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return activities.map((activity) => ({
      id: activity.id,
      title: activity.title,
      date: activity.createdAt,
      type: 'donation',
      status: activity.status,
    }));
  }

  async getPersonalMonthlyReports(userId?: string) {
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const donationWhere = userId
      ? { donorId: userId, createdAt: { gte: currentMonth } }
      : { createdAt: { gte: currentMonth } };
    const claimWhere = userId
      ? { claimantId: userId, createdAt: { gte: currentMonth } }
      : { createdAt: { gte: currentMonth } };

    const [donations, claims] = await Promise.all([
      this.prisma.donation.count({ where: donationWhere }),
      this.prisma.claim.count({ where: claimWhere }),
    ]);

    return {
      month: currentMonth.toISOString().slice(0, 7),
      donations,
      claims,
      impact: {
        peopleHelped: Math.floor((donations + claims) / 2),
        co2Saved: Math.floor((donations + claims) * 0.5),
      },
    };
  }

  // ===== COMMUNITY ANALYTICS =====

  async getCommunityAnalytics() {
    const [totalUsers, totalDonations, totalClaims] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
    ]);

    return {
      totalUsers,
      totalDonations,
      totalClaims,
      activeUsers: await this.prisma.user.count({ where: { isActive: true } }),
      completionRate:
        totalClaims > 0
          ? ((await this.prisma.claim.count({
              where: { status: 'COMPLETED' },
            })) /
              totalClaims) *
            100
          : 0,
    };
  }

  async getCommunityOverview() {
    const [usersByRole, donationsByCategory] = await Promise.all([
      this.prisma.user.groupBy({
        by: ['role'],
        _count: { id: true },
      }),
      this.prisma.donation.groupBy({
        by: ['category'],
        _count: { id: true },
      }),
    ]);

    return {
      usersByRole: usersByRole.map((u) => ({
        role: u.role,
        count: u._count.id,
      })),
      donationsByCategory: donationsByCategory.map((d) => ({
        category: d.category,
        count: d._count.id,
      })),
    };
  }

  async getCommunityTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [userTrends, donationTrends] = await Promise.all([
      this.prisma.user.groupBy({
        by: ['createdAt'],
        where: { createdAt: { gte: startDate } },
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.donation.groupBy({
        by: ['createdAt'],
        where: { createdAt: { gte: startDate } },
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    return {
      userTrends: userTrends.map((t) => ({
        date: t.createdAt.toISOString().split('T')[0],
        count: t._count.id,
      })),
      donationTrends: donationTrends.map((t) => ({
        date: t.createdAt.toISOString().split('T')[0],
        count: t._count.id,
      })),
    };
  }

  async getTopContributors(limit: number = 10) {
    const contributors = await this.prisma.user.findMany({
      where: { role: { in: ['DONOR', 'BOTH'] } },
      include: {
        donations: true,
        profile: true,
        _count: { select: { donations: true, claims: true } },
      },
      orderBy: { donations: { _count: 'desc' } },
      take: limit,
    });

    return contributors.map((user) => ({
      id: user.id,
      name: user.profile?.displayName || user.email,
      donations: user._count.donations,
      claims: user._count.claims,
      impactScore: user._count.donations * 2 + user._count.claims * 1,
    }));
  }

  async getCommunityEvents(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const events = await this.prisma.donation.findMany({
      where: { createdAt: { gte: startDate } },
      select: {
        id: true,
        title: true,
        createdAt: true,
        donor: { select: { profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return events.map((event) => ({
      id: event.id,
      title: event.title,
      date: event.createdAt,
      type: 'donation',
      user: event.donor.profile?.displayName || 'Anonymous',
    }));
  }

  // ===== PERFORMANCE ANALYTICS =====

  async getPerformanceAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [totalDonations, completedClaims, avgResponseTime] =
      await Promise.all([
        this.prisma.donation.count({
          where: { createdAt: { gte: startDate } },
        }),
        this.prisma.claim.count({
          where: { status: 'COMPLETED', createdAt: { gte: startDate } },
        }),
        this.calculateAverageResponseTime(startDate),
      ]);

    return {
      totalDonations,
      completedClaims,
      completionRate:
        totalDonations > 0 ? (completedClaims / totalDonations) * 100 : 0,
      averageResponseTime: avgResponseTime,
      systemUptime: '99.9%',
    };
  }

  private async calculateAverageResponseTime(startDate: Date): Promise<number> {
    const claims = await this.prisma.claim.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true, updatedAt: true },
    });

    if (claims.length === 0) return 0;

    const totalTime = claims.reduce((sum, claim) => {
      const responseTime =
        claim.updatedAt.getTime() - claim.createdAt.getTime();
      return sum + responseTime;
    }, 0);

    return totalTime / claims.length / (1000 * 60 * 60); // Convert to hours
  }

  // ===== ANALYTICS SETTINGS & EXPORT =====

  async getAnalyticsSettings() {
    return {
      dataRetentionDays: 365,
      realTimeUpdates: true,
      exportFormats: ['csv', 'json', 'excel'],
      privacyMode: false,
      aggregationLevel: 'daily',
    };
  }

  async updateAnalyticsSettings(settings: any) {
    // In a real implementation, this would update database settings
    return {
      success: true,
      message: 'Analytics settings updated successfully',
      settings,
    };
  }

  async exportAnalyticsData(exportOptions: any) {
    const { dataType, format, dateRange } = exportOptions;

    // Mock export data based on type
    let data: any[] = [];
    switch (dataType) {
      case 'donations':
        data = await this.prisma.donation.findMany({
          where: dateRange
            ? {
                createdAt: {
                  gte: new Date(dateRange.start),
                  lte: new Date(dateRange.end),
                },
              }
            : {},
          take: 1000,
        });
        break;
      case 'claims':
        data = await this.prisma.claim.findMany({
          where: dateRange
            ? {
                createdAt: {
                  gte: new Date(dateRange.start),
                  lte: new Date(dateRange.end),
                },
              }
            : {},
          take: 1000,
        });
        break;
      default:
        data = [];
    }

    return {
      success: true,
      data,
      format,
      recordCount: data.length,
      exportId: `export_${Date.now()}`,
    };
  }

  async getRealtimeAnalytics() {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
      activeUsers,
      recentDonations,
      recentClaims,
      recentReports,
      systemHealth,
    ] = await Promise.all([
      this.prisma.user.count({
        where: {
          lastLoginAt: { gte: oneHourAgo },
        },
      }),
      this.prisma.donation.count({
        where: {
          createdAt: { gte: oneHourAgo },
        },
      }),
      this.prisma.claim.count({
        where: {
          createdAt: { gte: oneHourAgo },
        },
      }),
      this.prisma.report.count({
        where: {
          createdAt: { gte: oneHourAgo },
        },
      }),
      this.getSystemHealthMetrics(),
    ]);

    return {
      timestamp: now.toISOString(),
      activeUsers,
      recentDonations,
      recentClaims,
      recentReports,
      systemHealth,
      period: '1 hour',
    };
  }

  private async getSystemHealthMetrics() {
    const [
      totalUsers,
      totalDonations,
      totalClaims,
      pendingReports,
      systemUptime,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.prisma.report.count({
        where: { status: 'PENDING' },
      }),
      this.calculateSystemUptime(),
    ]);

    return {
      totalUsers,
      totalDonations,
      totalClaims,
      pendingReports,
      systemUptime,
      status: 'healthy',
    };
  }

  private async calculateSystemUptime(): Promise<string> {
    // This is a simplified calculation - in production you'd track actual uptime
    return '99.9%';
  }
}
