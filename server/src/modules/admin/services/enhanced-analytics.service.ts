import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import {
  AdvancedAnalyticsQueryDto,
  TimePeriod,
  AdvancedDashboardDto,
  JumboStatsDto,
  DonationAnalyticsDetailDto,
  UserAnalyticsDetailDto,
  PlatformHealthDto,
  ComparisonMetricDto,
  TimeSeriesDataPointDto,
} from '../dto/advanced-analytics.dto';

@Injectable()
export class EnhancedAdminAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getAdvancedDashboard(
    query: AdvancedAnalyticsQueryDto,
  ): Promise<AdvancedDashboardDto> {
    const { period, startDate, endDate, includeComparison } = query;
    const dateRange = this.getDateRange(period, startDate, endDate);

    const [jumboStats, donations, users, platformHealth] = await Promise.all([
      this.getJumboStats(dateRange, includeComparison),
      this.getDetailedDonationAnalytics(dateRange, includeComparison || false),
      this.getDetailedUserAnalytics(dateRange, includeComparison || false),
      this.getPlatformHealth(dateRange),
    ]);

    return {
      jumboStats,
      donations,
      users,
      platformHealth,
      generatedAt: new Date().toISOString(),
      period: period || TimePeriod.LAST_30_DAYS,
      customDateRange:
        startDate && endDate ? { start: startDate, end: endDate } : undefined,
    };
  }

  private async getJumboStats(
    dateRange: { start: Date; end: Date },
    includeComparison: boolean = true,
  ): Promise<JumboStatsDto[]> {
    const compareRange = includeComparison
      ? this.getComparisonDateRange(dateRange)
      : null;

    // Current period stats
    const currentStats = await Promise.all([
      this.getTotalUsers(dateRange),
      this.getTotalDonations(dateRange),
      this.getTotalClaims(dateRange),
      this.getCompletedPickups(dateRange),
      this.getFoodSaved(dateRange),
      this.getCO2Reduced(dateRange),
      this.getPeopleHelped(dateRange),
      this.getAverageRating(dateRange),
    ]);

    // Previous period stats for comparison
    let previousStats: number[] | null = null;
    if (compareRange) {
      previousStats = await Promise.all([
        this.getTotalUsers(compareRange),
        this.getTotalDonations(compareRange),
        this.getTotalClaims(compareRange),
        this.getCompletedPickups(compareRange),
        this.getFoodSaved(compareRange),
        this.getCO2Reduced(compareRange),
        this.getPeopleHelped(compareRange),
        this.getAverageRating(compareRange),
      ]);
    }

    const createJumboStat = (
      label: string,
      current: number,
      previous: number | null,
      icon: string,
      color: string,
      formatter: (val: number) => string = (val) => val.toLocaleString(),
    ): JumboStatsDto => {
      const comparison =
        previous !== null
          ? this.calculateComparison(current, previous)
          : undefined;

      return {
        label,
        value: current,
        formattedValue: formatter(current),
        icon,
        color,
        comparison,
        trend: comparison
          ? comparison.change > 0
            ? 'up'
            : comparison.change < 0
              ? 'down'
              : 'stable'
          : undefined,
      };
    };

    return [
      createJumboStat(
        'Total Users',
        currentStats[0],
        previousStats?.[0] || null,
        '👥',
        '#3B82F6',
      ),
      createJumboStat(
        'Total Donations',
        currentStats[1],
        previousStats?.[1] || null,
        '🎁',
        '#10B981',
      ),
      createJumboStat(
        'Total Claims',
        currentStats[2],
        previousStats?.[2] || null,
        '📋',
        '#F59E0B',
      ),
      createJumboStat(
        'Completed Pickups',
        currentStats[3],
        previousStats?.[3] || null,
        '✅',
        '#8B5CF6',
      ),
      createJumboStat(
        'Food Saved',
        currentStats[4],
        previousStats?.[4] || null,
        '🍎',
        '#EF4444',
        (val) => `${val.toLocaleString()} lbs`,
      ),
      createJumboStat(
        'CO₂ Reduced',
        currentStats[5],
        previousStats?.[5] || null,
        '🌱',
        '#06B6D4',
        (val) => `${val.toLocaleString()} kg`,
      ),
      createJumboStat(
        'People Helped',
        currentStats[6],
        previousStats?.[6] || null,
        '❤️',
        '#F97316',
      ),
      createJumboStat(
        'Avg Rating',
        currentStats[7],
        previousStats?.[7] || null,
        '⭐',
        '#84CC16',
        (val) => val.toFixed(1),
      ),
    ];
  }

  private async getDetailedDonationAnalytics(
    dateRange: { start: Date; end: Date },
    includeComparison: boolean,
  ): Promise<DonationAnalyticsDetailDto> {
    // Time series data
    const donationsOverTime = await this.getDonationTimeSeries(
      dateRange,
      'donations',
    );
    const claimsOverTime = await this.getDonationTimeSeries(
      dateRange,
      'claims',
    );
    const completionsOverTime = await this.getDonationTimeSeries(
      dateRange,
      'completions',
    );
    const cancellationsOverTime = await this.getDonationTimeSeries(
      dateRange,
      'cancellations',
    );

    // Aggregated metrics
    const currentTotals = await this.getDonationTotals(dateRange);
    const previousTotals = includeComparison
      ? await this.getDonationTotals(this.getComparisonDateRange(dateRange))
      : null;

    // Category and status distributions
    const [topCategories, urgencyDistribution, statusDistribution] =
      await Promise.all([
        this.getTopDonationCategories(dateRange),
        this.getDonationUrgencyDistribution(dateRange),
        this.getDonationStatusDistribution(dateRange),
      ]);

    return {
      donationsOverTime,
      claimsOverTime,
      completionsOverTime,
      cancellationsOverTime,
      totalDonations: this.calculateComparison(
        currentTotals.donations,
        previousTotals?.donations || 0,
      ),
      totalClaims: this.calculateComparison(
        currentTotals.claims,
        previousTotals?.claims || 0,
      ),
      completionRate: this.calculateComparison(
        currentTotals.completionRate,
        previousTotals?.completionRate || 0,
      ),
      cancellationRate: this.calculateComparison(
        currentTotals.cancellationRate,
        previousTotals?.cancellationRate || 0,
      ),
      averageClaimTime: this.calculateComparison(
        currentTotals.averageClaimTime,
        previousTotals?.averageClaimTime || 0,
      ),
      topCategories,
      urgencyDistribution,
      statusDistribution,
    };
  }

  private async getDetailedUserAnalytics(
    dateRange: { start: Date; end: Date },
    includeComparison: boolean,
  ): Promise<UserAnalyticsDetailDto> {
    // Time series data
    const registrationsOverTime = await this.getUserTimeSeries(
      dateRange,
      'registrations',
    );
    const activeUsersOverTime = await this.getUserTimeSeries(
      dateRange,
      'active',
    );
    const deletedUsersOverTime = await this.getUserTimeSeries(
      dateRange,
      'deleted',
    );

    // Aggregated metrics
    const currentTotals = await this.getUserTotals(dateRange);
    const previousTotals = includeComparison
      ? await this.getUserTotals(this.getComparisonDateRange(dateRange))
      : null;

    // Distribution data
    const [
      usersByRole,
      usersByType,
      verificationStatusDistribution,
      topCities,
    ] = await Promise.all([
      this.getUsersByRole(dateRange),
      this.getUsersByType(dateRange),
      this.getVerificationStatusDistribution(dateRange),
      this.getTopCities(dateRange),
    ]);

    return {
      registrationsOverTime,
      activeUsersOverTime,
      deletedUsersOverTime,
      totalUsers: this.calculateComparison(
        currentTotals.total,
        previousTotals?.total || 0,
      ),
      activeUsers: this.calculateComparison(
        currentTotals.active,
        previousTotals?.active || 0,
      ),
      verifiedUsers: this.calculateComparison(
        currentTotals.verified,
        previousTotals?.verified || 0,
      ),
      deletedUsers: this.calculateComparison(
        currentTotals.deleted,
        previousTotals?.deleted || 0,
      ),
      usersByRole,
      usersByType,
      verificationStatusDistribution,
      topCities,
    };
  }

  private async getPlatformHealth(dateRange: {
    start: Date;
    end: Date;
  }): Promise<PlatformHealthDto> {
    // Key health metrics
    const keyMetrics: JumboStatsDto[] = [
      {
        label: 'System Uptime',
        value: 99.9,
        formattedValue: '99.9%',
        icon: '🚀',
        color: '#10B981',
      },
      {
        label: 'Response Time',
        value: 150,
        formattedValue: '150ms',
        icon: '⚡',
        color: '#F59E0B',
      },
      {
        label: 'Error Rate',
        value: 0.01,
        formattedValue: '0.01%',
        icon: '🛡️',
        color: '#EF4444',
      },
      {
        label: 'Active Sessions',
        value: 234,
        formattedValue: '234',
        icon: '👤',
        color: '#8B5CF6',
      },
    ];

    // Mock time series data - in production, this would come from monitoring systems
    const dailyActiveUsers: TimeSeriesDataPointDto[] = [];
    const systemLoad: TimeSeriesDataPointDto[] = [];

    for (let i = 0; i < 30; i++) {
      const date = new Date(dateRange.end.getTime() - i * 24 * 60 * 60 * 1000);
      dailyActiveUsers.unshift({
        date: date.toISOString().split('T')[0],
        value: Math.floor(Math.random() * 50) + 100,
      });
      systemLoad.unshift({
        date: date.toISOString().split('T')[0],
        value: Math.random() * 0.8 + 0.1,
      });
    }

    return {
      keyMetrics,
      dailyActiveUsers,
      systemLoad,
      averageResponseTime: 150,
      errorRate: 0.01,
      uptime: 99.9,
      topErrors: [
        {
          error: 'Database timeout',
          count: 3,
          lastOccurred: new Date().toISOString(),
        },
        {
          error: 'API rate limit',
          count: 1,
          lastOccurred: new Date().toISOString(),
        },
      ],
    };
  }

  // Helper methods for data retrieval
  private async getTotalUsers(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    return this.prisma.user.count({
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
        deletedAt: null,
      },
    });
  }

  private async getTotalDonations(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    return this.prisma.donation.count({
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
      },
    });
  }

  private async getTotalClaims(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    return this.prisma.claim.count({
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
      },
    });
  }

  private async getCompletedPickups(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    return this.prisma.claim.count({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: dateRange.start, lte: dateRange.end },
      },
    });
  }

  private async getFoodSaved(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    const result = await this.prisma.donation.aggregate({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: dateRange.start, lte: dateRange.end },
      },
      _sum: { quantity: true },
    });
    return Math.round(result._sum.quantity || 0);
  }

  private async getCO2Reduced(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    const result = await this.prisma.impactStat.aggregate({
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
      },
      _sum: { carbonSaved: true },
    });
    return Math.round(result._sum.carbonSaved || 0);
  }

  private async getPeopleHelped(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    return this.prisma.claim.count({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: dateRange.start, lte: dateRange.end },
      },
    });
  }

  private async getAverageRating(dateRange: {
    start: Date;
    end: Date;
  }): Promise<number> {
    const result = await this.prisma.rating.aggregate({
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
      },
      _avg: { score: true },
    });
    return Number(result._avg.score?.toFixed(1)) || 0;
  }

  // Time series helper methods
  private async getDonationTimeSeries(
    dateRange: { start: Date; end: Date },
    type: 'donations' | 'claims' | 'completions' | 'cancellations',
  ): Promise<TimeSeriesDataPointDto[]> {
    const days = Math.ceil(
      (dateRange.end.getTime() - dateRange.start.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const data: TimeSeriesDataPointDto[] = [];

    for (let i = 0; i < days; i++) {
      const date = new Date(
        dateRange.start.getTime() + i * 24 * 60 * 60 * 1000,
      );
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

      let count = 0;
      switch (type) {
        case 'donations':
          count = await this.prisma.donation.count({
            where: { createdAt: { gte: date, lt: nextDate } },
          });
          break;
        case 'claims':
          count = await this.prisma.claim.count({
            where: { createdAt: { gte: date, lt: nextDate } },
          });
          break;
        case 'completions':
          count = await this.prisma.claim.count({
            where: {
              status: 'COMPLETED',
              updatedAt: { gte: date, lt: nextDate },
            },
          });
          break;
        case 'cancellations':
          count = await this.prisma.donation.count({
            where: {
              status: 'CANCELLED',
              updatedAt: { gte: date, lt: nextDate },
            },
          });
          break;
      }

      data.push({
        date: date.toISOString().split('T')[0],
        value: count,
      });
    }

    return data;
  }

  private async getUserTimeSeries(
    dateRange: { start: Date; end: Date },
    type: 'registrations' | 'active' | 'deleted',
  ): Promise<TimeSeriesDataPointDto[]> {
    const days = Math.ceil(
      (dateRange.end.getTime() - dateRange.start.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const data: TimeSeriesDataPointDto[] = [];

    for (let i = 0; i < days; i++) {
      const date = new Date(
        dateRange.start.getTime() + i * 24 * 60 * 60 * 1000,
      );
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

      let count = 0;
      switch (type) {
        case 'registrations':
          count = await this.prisma.user.count({
            where: {
              createdAt: { gte: date, lt: nextDate },
              deletedAt: null,
            },
          });
          break;
        case 'active':
          count = await this.prisma.user.count({
            where: {
              lastLoginAt: { gte: date, lt: nextDate },
              deletedAt: null,
            },
          });
          break;
        case 'deleted':
          count = await this.prisma.user.count({
            where: {
              deletedAt: { gte: date, lt: nextDate },
            },
          });
          break;
      }

      data.push({
        date: date.toISOString().split('T')[0],
        value: count,
      });
    }

    return data;
  }

  // Aggregation helper methods
  private async getDonationTotals(dateRange: { start: Date; end: Date }) {
    const [donations, claims, completed, cancelled] = await Promise.all([
      this.prisma.donation.count({
        where: { createdAt: { gte: dateRange.start, lte: dateRange.end } },
      }),
      this.prisma.claim.count({
        where: { createdAt: { gte: dateRange.start, lte: dateRange.end } },
      }),
      this.prisma.claim.count({
        where: {
          status: 'COMPLETED',
          updatedAt: { gte: dateRange.start, lte: dateRange.end },
        },
      }),
      this.prisma.donation.count({
        where: {
          status: 'CANCELLED',
          updatedAt: { gte: dateRange.start, lte: dateRange.end },
        },
      }),
    ]);

    return {
      donations,
      claims,
      completionRate: claims > 0 ? (completed / claims) * 100 : 0,
      cancellationRate: donations > 0 ? (cancelled / donations) * 100 : 0,
      averageClaimTime: 2.5, // Mock data - would calculate from actual pickup logs
    };
  }

  private async getUserTotals(dateRange: { start: Date; end: Date }) {
    const [total, active, verified, deleted] = await Promise.all([
      this.prisma.user.count({
        where: {
          createdAt: { gte: dateRange.start, lte: dateRange.end },
          deletedAt: null,
        },
      }),
      this.prisma.user.count({
        where: {
          lastLoginAt: { gte: dateRange.start, lte: dateRange.end },
          deletedAt: null,
        },
      }),
      this.prisma.user.count({
        where: {
          isVerified: true,
          createdAt: { gte: dateRange.start, lte: dateRange.end },
          deletedAt: null,
        },
      }),
      this.prisma.user.count({
        where: {
          deletedAt: { gte: dateRange.start, lte: dateRange.end },
        },
      }),
    ]);

    return { total, active, verified, deleted };
  }

  private async getTopDonationCategories(dateRange: {
    start: Date;
    end: Date;
  }) {
    const categories = await this.prisma.donation.groupBy({
      by: ['category'],
      where: { createdAt: { gte: dateRange.start, lte: dateRange.end } },
      _count: { category: true },
      orderBy: { _count: { category: 'desc' } },
      take: 10,
    });

    const total = categories.reduce((sum, cat) => sum + cat._count.category, 0);

    return categories.map((cat) => ({
      category: cat.category,
      count: cat._count.category,
      percentage: Math.round((cat._count.category / total) * 100),
      change: 0, // Would calculate from previous period
    }));
  }

  private async getDonationUrgencyDistribution(dateRange: {
    start: Date;
    end: Date;
  }) {
    const urgencies = await this.prisma.donation.groupBy({
      by: ['urgency'],
      where: { createdAt: { gte: dateRange.start, lte: dateRange.end } },
      _count: { urgency: true },
    });

    const total = urgencies.reduce((sum, urg) => sum + urg._count.urgency, 0);

    return urgencies.map((urg) => ({
      urgency: urg.urgency,
      count: urg._count.urgency,
      percentage: Math.round((urg._count.urgency / total) * 100),
    }));
  }

  private async getDonationStatusDistribution(dateRange: {
    start: Date;
    end: Date;
  }) {
    const statuses = await this.prisma.donation.groupBy({
      by: ['status'],
      where: { createdAt: { gte: dateRange.start, lte: dateRange.end } },
      _count: { status: true },
    });

    const total = statuses.reduce(
      (sum, status) => sum + status._count.status,
      0,
    );

    return statuses.map((status) => ({
      status: status.status,
      count: status._count.status,
      percentage: Math.round((status._count.status / total) * 100),
    }));
  }

  private async getUsersByRole(dateRange: { start: Date; end: Date }) {
    const roles = await this.prisma.user.groupBy({
      by: ['role'],
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
        deletedAt: null,
      },
      _count: { role: true },
    });

    const total = roles.reduce((sum, role) => sum + role._count.role, 0);

    return roles.map((role) => ({
      role: role.role,
      count: role._count.role,
      percentage: Math.round((role._count.role / total) * 100),
      change: 0, // Would calculate from previous period
    }));
  }

  private async getUsersByType(dateRange: { start: Date; end: Date }) {
    const types = await this.prisma.user.groupBy({
      by: ['userType'],
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
        deletedAt: null,
      },
      _count: { userType: true },
    });

    const total = types.reduce((sum, type) => sum + type._count.userType, 0);

    return types.map((type) => ({
      type: type.userType,
      count: type._count.userType,
      percentage: Math.round((type._count.userType / total) * 100),
    }));
  }

  private async getVerificationStatusDistribution(dateRange: {
    start: Date;
    end: Date;
  }) {
    const statuses = await this.prisma.user.groupBy({
      by: ['verificationStatus'],
      where: {
        createdAt: { gte: dateRange.start, lte: dateRange.end },
        deletedAt: null,
      },
      _count: { verificationStatus: true },
    });

    const total = statuses.reduce(
      (sum, status) => sum + status._count.verificationStatus,
      0,
    );

    return statuses.map((status) => ({
      status: status.verificationStatus,
      count: status._count.verificationStatus,
      percentage: Math.round((status._count.verificationStatus / total) * 100),
    }));
  }

  private async getTopCities(dateRange: { start: Date; end: Date }) {
    // This would need to join with addresses table
    const cityStats = await this.prisma.address.groupBy({
      by: ['city', 'state'],
      where: {
        user: {
          createdAt: { gte: dateRange.start, lte: dateRange.end },
          deletedAt: null,
        },
      },
      _count: { city: true },
      orderBy: { _count: { city: 'desc' } },
      take: 10,
    });

    return Promise.all(
      cityStats.map(async (city) => {
        const donationCount = await this.prisma.donation.count({
          where: {
            address: {
              city: city.city,
              state: city.state,
            },
            createdAt: { gte: dateRange.start, lte: dateRange.end },
          },
        });

        return {
          city: city.city,
          state: city.state,
          userCount: city._count.city,
          donationCount,
        };
      }),
    );
  }

  // Utility methods
  private getDateRange(
    period?: TimePeriod,
    startDate?: string,
    endDate?: string,
  ): { start: Date; end: Date } {
    if (startDate && endDate) {
      return {
        start: new Date(startDate),
        end: new Date(endDate),
      };
    }

    const end = new Date();
    let start = new Date();

    switch (period) {
      case TimePeriod.TODAY:
        start.setHours(0, 0, 0, 0);
        break;
      case TimePeriod.YESTERDAY:
        start.setDate(start.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;
      case TimePeriod.LAST_7_DAYS:
        start.setDate(start.getDate() - 7);
        break;
      case TimePeriod.LAST_30_DAYS:
        start.setDate(start.getDate() - 30);
        break;
      case TimePeriod.LAST_3_MONTHS:
        start.setMonth(start.getMonth() - 3);
        break;
      case TimePeriod.LAST_6_MONTHS:
        start.setMonth(start.getMonth() - 6);
        break;
      case TimePeriod.LAST_YEAR:
        start.setFullYear(start.getFullYear() - 1);
        break;
      case TimePeriod.ALL_TIME:
        start = new Date('2020-01-01'); // Platform launch date
        break;
      default:
        start.setDate(start.getDate() - 30);
    }

    return { start, end };
  }

  private getComparisonDateRange(dateRange: { start: Date; end: Date }): {
    start: Date;
    end: Date;
  } {
    const duration = dateRange.end.getTime() - dateRange.start.getTime();
    return {
      start: new Date(dateRange.start.getTime() - duration),
      end: new Date(dateRange.start.getTime()),
    };
  }

  private calculateComparison(
    current: number,
    previous: number,
  ): ComparisonMetricDto {
    const change = current - previous;
    const changePercent = previous !== 0 ? (change / previous) * 100 : 0;

    return {
      current,
      previous,
      change,
      changePercent: Math.round(changePercent * 100) / 100,
      trend: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
    };
  }
}
