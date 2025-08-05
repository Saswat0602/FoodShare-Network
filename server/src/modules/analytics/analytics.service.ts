import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getPlatformOverview(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      totalUsers,
      newUsers,
      activeUsers,
      totalDonations,
      newDonations,
      totalClaims,
      newClaims,
      totalRatings,
      newRatings,
      totalReports,
      newReports,
      impactMetrics,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.prisma.user.count({
        where: { isActive: true },
      }),
      this.prisma.donation.count(),
      this.prisma.donation.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.prisma.claim.count(),
      this.prisma.claim.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.prisma.rating.count(),
      this.prisma.rating.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.prisma.report.count(),
      this.prisma.report.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.getImpactMetrics(startDate),
    ]);

    return {
      overview: {
        totalUsers,
        newUsers,
        activeUsers,
        totalDonations,
        newDonations,
        totalClaims,
        newClaims,
        totalRatings,
        newRatings,
        totalReports,
        newReports,
      },
      impactMetrics,
    };
  }

  async getUserAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      userGrowth,
      userRoles,
      userTypes,
      userActivity,
      topUsers,
      userRetention,
    ] = await Promise.all([
      this.getUserGrowthTrends(startDate),
      this.getUserRoleDistribution(),
      this.getUserTypeDistribution(),
      this.getUserActivityMetrics(startDate),
      this.getTopUsers(),
      this.getUserRetentionMetrics(startDate),
    ]);

    return {
      userGrowth,
      userRoles,
      userTypes,
      userActivity,
      topUsers,
      userRetention,
    };
  }

  async getDonationAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      donationTrends,
      donationCategories,
      donationUrgency,
      donationStatus,
      topDonors,
      donationImpact,
    ] = await Promise.all([
      this.getDonationTrends(startDate),
      this.getDonationCategoryDistribution(),
      this.getDonationUrgencyDistribution(),
      this.getDonationStatusDistribution(),
      this.getTopDonors(),
      this.getDonationImpactMetrics(startDate),
    ]);

    return {
      donationTrends,
      donationCategories,
      donationUrgency,
      donationStatus,
      topDonors,
      donationImpact,
    };
  }

  async getClaimAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      claimTrends,
      claimStatus,
      claimCompletion,
      topClaimants,
      claimEfficiency,
    ] = await Promise.all([
      this.getClaimTrends(startDate),
      this.getClaimStatusDistribution(),
      this.getClaimCompletionMetrics(startDate),
      this.getTopClaimants(),
      this.getClaimEfficiencyMetrics(startDate),
    ]);

    return {
      claimTrends,
      claimStatus,
      claimCompletion,
      topClaimants,
      claimEfficiency,
    };
  }

  async getRatingAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      ratingTrends,
      ratingDistribution,
      ratingTypes,
      topRatedUsers,
      ratingQuality,
    ] = await Promise.all([
      this.getRatingTrends(startDate),
      this.getRatingDistribution(),
      this.getRatingTypeDistribution(),
      this.getTopRatedUsers(),
      this.getRatingQualityMetrics(),
    ]);

    return {
      ratingTrends,
      ratingDistribution,
      ratingTypes,
      topRatedUsers,
      ratingQuality,
    };
  }

  async getGeographicAnalytics() {
    const [
      userLocations,
      donationLocations,
      claimLocations,
      geographicImpact,
    ] = await Promise.all([
      this.getUserGeographicDistribution(),
      this.getDonationGeographicDistribution(),
      this.getClaimGeographicDistribution(),
      this.getGeographicImpactMetrics(),
    ]);

    return {
      userLocations,
      donationLocations,
      claimLocations,
      geographicImpact,
    };
  }

  async getPerformanceMetrics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      responseTimes,
      successRates,
      errorRates,
      systemPerformance,
    ] = await Promise.all([
      this.getResponseTimeMetrics(startDate),
      this.getSuccessRateMetrics(startDate),
      this.getErrorRateMetrics(startDate),
      this.getSystemPerformanceMetrics(),
    ]);

    return {
      responseTimes,
      successRates,
      errorRates,
      systemPerformance,
    };
  }

  // Helper methods for specific analytics
  private async getImpactMetrics(startDate: Date) {
    const totalDonations = await this.prisma.donation.count({
      where: { createdAt: { gte: startDate } },
    });

    const completedClaims = await this.prisma.claim.count({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
    });

    const totalUsersHelped = await this.prisma.claim.groupBy({
      by: ['claimantId'],
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
    });

    return {
      totalDonations,
      completedClaims,
      uniqueUsersHelped: totalUsersHelped.length,
      averageDonationsPerUser: totalDonations / Math.max(totalUsersHelped.length, 1),
    };
  }

  private async getUserGrowthTrends(startDate: Date) {
    const trends = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map(trend => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  private async getUserRoleDistribution() {
    return this.prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
    });
  }

  private async getUserTypeDistribution() {
    return this.prisma.user.groupBy({
      by: ['userType'],
      _count: { userType: true },
    });
  }

  private async getUserActivityMetrics(startDate: Date) {
    const activeUsers = await this.prisma.user.count({
      where: {
        isActive: true,
        lastLoginAt: { gte: startDate },
      },
    });

    const totalUsers = await this.prisma.user.count();

    return {
      activeUsers,
      totalUsers,
      activityRate: (activeUsers / totalUsers) * 100,
    };
  }

  private async getTopUsers() {
    return this.prisma.user.findMany({
      take: 10,
      orderBy: {
        profile: {
          totalDonations: 'desc',
        },
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
            totalDonations: true,
            totalClaims: true,
            averageRating: true,
          },
        },
      },
    });
  }

  private async getUserRetentionMetrics(startDate: Date) {
    // This would typically calculate user retention rates
    // For now, returning mock data
    return {
      day1Retention: 85,
      day7Retention: 65,
      day30Retention: 45,
    };
  }

  private async getDonationTrends(startDate: Date) {
    const trends = await this.prisma.donation.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map(trend => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  private async getDonationCategoryDistribution() {
    return this.prisma.donation.groupBy({
      by: ['category'],
      _count: { category: true },
    });
  }

  private async getDonationUrgencyDistribution() {
    return this.prisma.donation.groupBy({
      by: ['urgency'],
      _count: { urgency: true },
    });
  }

  private async getDonationStatusDistribution() {
    return this.prisma.donation.groupBy({
      by: ['status'],
      _count: { status: true },
    });
  }

  private async getTopDonors() {
    return this.prisma.user.findMany({
      take: 10,
      where: {
        profile: {
          totalDonations: { gt: 0 },
        },
      },
      orderBy: {
        profile: {
          totalDonations: 'desc',
        },
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
            totalDonations: true,
            averageRating: true,
          },
        },
      },
    });
  }

  private async getDonationImpactMetrics(startDate: Date) {
    const totalDonations = await this.prisma.donation.count({
      where: { createdAt: { gte: startDate } },
    });

    const claimedDonations = await this.prisma.donation.count({
      where: {
        createdAt: { gte: startDate },
        status: { in: ['CLAIMED', 'PICKED_UP', 'COMPLETED'] },
      },
    });

    return {
      totalDonations,
      claimedDonations,
      claimRate: (claimedDonations / totalDonations) * 100,
    };
  }

  private async getClaimTrends(startDate: Date) {
    const trends = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map(trend => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  private async getClaimStatusDistribution() {
    return this.prisma.claim.groupBy({
      by: ['status'],
      _count: { status: true },
    });
  }

  private async getClaimCompletionMetrics(startDate: Date) {
    const totalClaims = await this.prisma.claim.count({
      where: { createdAt: { gte: startDate } },
    });

    const completedClaims = await this.prisma.claim.count({
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED',
      },
    });

    return {
      totalClaims,
      completedClaims,
      completionRate: (completedClaims / totalClaims) * 100,
    };
  }

  private async getTopClaimants() {
    return this.prisma.user.findMany({
      take: 10,
      where: {
        profile: {
          totalClaims: { gt: 0 },
        },
      },
      orderBy: {
        profile: {
          totalClaims: 'desc',
        },
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
            totalClaims: true,
            averageRating: true,
          },
        },
      },
    });
  }

  private async getClaimEfficiencyMetrics(startDate: Date) {
    // This would calculate average time from claim to completion
    return {
      averageClaimToCompletionTime: 2.5, // hours
      averagePickupTime: 1.2, // hours
    };
  }

  private async getRatingTrends(startDate: Date) {
    const trends = await this.prisma.rating.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map(trend => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  private async getRatingDistribution() {
    return this.prisma.rating.groupBy({
      by: ['score'],
      _count: { score: true },
    });
  }

  private async getRatingTypeDistribution() {
    return this.prisma.rating.groupBy({
      by: ['type'],
      _count: { type: true },
    });
  }

  private async getTopRatedUsers() {
    return this.prisma.user.findMany({
      take: 10,
      where: {
        profile: {
          averageRating: { gt: 0 },
        },
      },
      orderBy: {
        profile: {
          averageRating: 'desc',
        },
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
            averageRating: true,
            totalRatings: true,
          },
        },
      },
    });
  }

  private async getRatingQualityMetrics() {
    const averageRating = await this.prisma.rating.aggregate({
      _avg: { score: true },
    });

    const totalRatings = await this.prisma.rating.count();

    return {
      averageRating: averageRating._avg.score || 0,
      totalRatings,
    };
  }

  private async getUserGeographicDistribution() {
    // This would use geospatial queries to group users by location
    return [];
  }

  private async getDonationGeographicDistribution() {
    // This would use geospatial queries to group donations by location
    return [];
  }

  private async getClaimGeographicDistribution() {
    // This would use geospatial queries to group claims by location
    return [];
  }

  private async getGeographicImpactMetrics() {
    // This would calculate impact metrics by geographic region
    return {};
  }

  private async getResponseTimeMetrics(startDate: Date) {
    // This would typically come from application monitoring
    return {
      averageResponseTime: 150, // ms
      p95ResponseTime: 300, // ms
      p99ResponseTime: 500, // ms
    };
  }

  private async getSuccessRateMetrics(startDate: Date) {
    // This would typically come from application monitoring
    return {
      overallSuccessRate: 99.5,
      apiSuccessRate: 99.8,
      databaseSuccessRate: 99.9,
    };
  }

  private async getErrorRateMetrics(startDate: Date) {
    // This would typically come from application monitoring
    return {
      errorRate: 0.5,
      topErrors: [
        { error: 'Validation Error', count: 150 },
        { error: 'Authentication Error', count: 75 },
        { error: 'Database Error', count: 25 },
      ],
    };
  }

  private async getSystemPerformanceMetrics() {
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();

    return {
      memoryUsage: {
        rss: memoryUsage.rss,
        heapTotal: memoryUsage.heapTotal,
        heapUsed: memoryUsage.heapUsed,
        external: memoryUsage.external,
      },
      uptime,
      cpuUsage: process.cpuUsage(),
    };
  }

  async generateReport(reportType: string, filters: any = {}) {
    switch (reportType) {
      case 'user-growth':
        return this.getUserAnalytics(filters.days || 30);
      case 'donation-impact':
        return this.getDonationAnalytics(filters.days || 30);
      case 'claim-efficiency':
        return this.getClaimAnalytics(filters.days || 30);
      case 'rating-quality':
        return this.getRatingAnalytics(filters.days || 30);
      case 'geographic':
        return this.getGeographicAnalytics();
      case 'performance':
        return this.getPerformanceMetrics(filters.days || 30);
      default:
        throw new Error('Invalid report type');
    }
  }
} 