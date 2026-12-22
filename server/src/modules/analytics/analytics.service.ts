import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { PersonalAnalyticsService } from './services/personal-analytics.service';
import { CommunityAnalyticsService } from './services/community-analytics.service';
import { RealTimeAnalyticsService } from './services/real-time-analytics.service';
import { ReportAnalyticsService } from './services/report-analytics.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private personalAnalyticsService: PersonalAnalyticsService,
    private communityAnalyticsService: CommunityAnalyticsService,
    private realTimeAnalyticsService: RealTimeAnalyticsService,
    private reportAnalyticsService: ReportAnalyticsService,
  ) {}

  // Platform Overview Analytics
  async getPlatformOverview(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalDonations,
      totalClaims,
      totalRatings,
      newUsers,
      newDonations,
      newClaims,
      newRatings,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.prisma.rating.count(),
      this.prisma.user.count({ where: { createdAt: { gte: startDate } } }),
      this.prisma.donation.count({ where: { createdAt: { gte: startDate } } }),
      this.prisma.claim.count({ where: { createdAt: { gte: startDate } } }),
      this.prisma.rating.count({ where: { createdAt: { gte: startDate } } }),
    ]);

    return {
      totalUsers,
      totalDonations,
      totalClaims,
      totalRatings,
      newUsers,
      newDonations,
      newClaims,
      newRatings,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async getUserAnalytics(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [totalUsers, activeUsers, newUsers, userTypes, userActivity] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.user.count({ where: { createdAt: { gte: startDate } } }),
        this.getUserTypeBreakdown(),
        this.getUserActivityTrend(startDate),
      ]);

    return {
      totalUsers,
      activeUsers,
      newUsers,
      userTypes,
      userActivity,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async getDonationAnalytics(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      totalDonations,
      activeDonations,
      newDonations,
      categoryBreakdown,
      donationTrend,
    ] = await Promise.all([
      this.prisma.donation.count(),
      this.prisma.donation.count({ where: { status: 'ACTIVE' } }),
      this.prisma.donation.count({ where: { createdAt: { gte: startDate } } }),
      this.getDonationCategoryBreakdown(),
      this.getDonationTrend(startDate),
    ]);

    return {
      totalDonations,
      activeDonations,
      newDonations,
      categoryBreakdown,
      donationTrend,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async getClaimAnalytics(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      totalClaims,
      successfulClaims,
      newClaims,
      statusBreakdown,
      claimTrend,
    ] = await Promise.all([
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: 'COMPLETED' } }),
      this.prisma.claim.count({ where: { createdAt: { gte: startDate } } }),
      this.getClaimStatusBreakdown(),
      this.getClaimTrend(startDate),
    ]);

    return {
      totalClaims,
      successfulClaims,
      newClaims,
      statusBreakdown,
      claimTrend,
      successRate: totalClaims > 0 ? (successfulClaims / totalClaims) * 100 : 0,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async getRatingAnalytics(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      totalRatings,
      newRatings,
      averageRating,
      ratingDistribution,
      ratingTrend,
    ] = await Promise.all([
      this.prisma.rating.count(),
      this.prisma.rating.count({ where: { createdAt: { gte: startDate } } }),
      this.getAverageRating(),
      this.getRatingDistribution(),
      this.getRatingTrend(startDate),
    ]);

    return {
      totalRatings,
      newRatings,
      averageRating,
      ratingDistribution,
      ratingTrend,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async getGeographicAnalytics() {
    const donations = await this.prisma.donation.findMany({
      include: {
        address: true,
      },
    });

    const geographicData = donations.reduce(
      (acc, donation) => {
        const city = donation.address?.city || 'Unknown';
        const state = donation.address?.state || 'Unknown';
        const country = donation.address?.country || 'Unknown';

        if (!acc[country]) acc[country] = {};
        if (!acc[country][state]) acc[country][state] = {};
        if (!acc[country][state][city]) acc[country][state][city] = 0;

        acc[country][state][city]++;
        return acc;
      },
      {} as Record<string, Record<string, Record<string, number>>>,
    );

    return {
      geographicData,
      totalLocations: Object.keys(geographicData).length,
    };
  }

  async getPerformanceMetrics(days: number = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [responseTime, successRate, userSatisfaction, systemUptime] =
      await Promise.all([
        this.getAverageResponseTime(),
        this.getSuccessRate(),
        this.getUserSatisfaction(),
        this.getSystemUptime(),
      ]);

    return {
      responseTime,
      successRate,
      userSatisfaction,
      systemUptime,
      period: { days, startDate, endDate: new Date() },
    };
  }

  async generateReport(reportType: string, filters?: any) {
    return this.reportAnalyticsService.generateReport(reportType, filters);
  }

  // Personal Analytics - Delegated to PersonalAnalyticsService
  async getPersonalAnalytics(userId: string) {
    return this.personalAnalyticsService.getPersonalAnalytics(userId);
  }

  async getPersonalImpact(userId: string) {
    return this.personalAnalyticsService.getPersonalImpact(userId);
  }

  async getPersonalTrends(userId: string) {
    return this.personalAnalyticsService.getPersonalTrends(userId);
  }

  async getPersonalAchievements(userId: string) {
    return this.personalAnalyticsService.getPersonalAchievements(userId);
  }

  async getPersonalStats(userId: string) {
    return this.personalAnalyticsService.getPersonalStats(userId);
  }

  async getPersonalActivityHistory(userId: string) {
    return this.personalAnalyticsService.getPersonalActivityHistory(userId);
  }

  async getPersonalMonthlyReports(userId: string) {
    return this.personalAnalyticsService.getPersonalMonthlyReports(userId);
  }

  // Community Analytics - Delegated to CommunityAnalyticsService
  async getCommunityAnalytics() {
    return this.communityAnalyticsService.getCommunityAnalytics();
  }

  async getCommunityOverview() {
    return this.communityAnalyticsService.getCommunityOverview();
  }

  async getCommunityTrends() {
    return this.communityAnalyticsService.getCommunityTrends();
  }

  async getTopContributors() {
    return this.communityAnalyticsService.getTopContributors();
  }

  async getCommunityEvents() {
    return this.communityAnalyticsService.getCommunityEvents();
  }

  // Reports - Delegated to ReportAnalyticsService
  async getReportHistory(userId: string) {
    return this.reportAnalyticsService.getReportHistory(userId);
  }

  async downloadReport(userId: string, reportId: string) {
    return this.reportAnalyticsService.downloadReport(userId, reportId);
  }

  // Real-time Analytics - Delegated to RealTimeAnalyticsService
  async getRealTimeAnalytics() {
    return this.realTimeAnalyticsService.getRealTimeAnalytics();
  }

  async getLiveActivity() {
    return this.realTimeAnalyticsService.getLiveActivity();
  }

  // Settings - Delegated to ReportAnalyticsService
  async getAnalyticsSettings(userId: string) {
    return this.reportAnalyticsService.getAnalyticsSettings(userId);
  }

  async updateAnalyticsSettings(userId: string, settings: any) {
    return this.reportAnalyticsService.updateAnalyticsSettings(
      userId,
      settings,
    );
  }

  // Export - Delegated to ReportAnalyticsService
  async exportAnalytics(userId: string, exportOptions: any) {
    return this.reportAnalyticsService.exportAnalytics(userId, exportOptions);
  }

  // Helper methods
  private async getUserTypeBreakdown() {
    const users = await this.prisma.user.findMany({
      select: { userType: true },
    });

    const breakdown = users.reduce(
      (acc, user) => {
        acc[user.userType] = (acc[user.userType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(breakdown).map(([userType, count]) => ({
      userType,
      count,
    }));
  }

  private async getUserActivityTrend(startDate: Date) {
    const users = await this.prisma.user.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true },
    });

    return this.groupByDate(users, 'createdAt');
  }

  private async getDonationCategoryBreakdown() {
    const donations = await this.prisma.donation.findMany({
      select: { category: true },
    });

    const breakdown = donations.reduce(
      (acc, donation) => {
        acc[donation.category] = (acc[donation.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(breakdown).map(([category, count]) => ({
      category,
      count,
    }));
  }

  private async getDonationTrend(startDate: Date) {
    const donations = await this.prisma.donation.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true },
    });

    return this.groupByDate(donations, 'createdAt');
  }

  private async getClaimStatusBreakdown() {
    const claims = await this.prisma.claim.findMany({
      select: { status: true },
    });

    const breakdown = claims.reduce(
      (acc, claim) => {
        acc[claim.status] = (acc[claim.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(breakdown).map(([status, count]) => ({
      status,
      count,
    }));
  }

  private async getClaimTrend(startDate: Date) {
    const claims = await this.prisma.claim.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true },
    });

    return this.groupByDate(claims, 'createdAt');
  }

  private async getAverageRating(): Promise<number> {
    const ratings = await this.prisma.rating.findMany({
      select: { score: true },
    });

    if (ratings.length === 0) return 0;
    return (
      ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length
    );
  }

  private async getRatingDistribution() {
    const ratings = await this.prisma.rating.findMany({
      select: { score: true },
    });

    const distribution = ratings.reduce(
      (acc, rating) => {
        acc[rating.score] = (acc[rating.score] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(distribution).map(([score, count]) => ({
      score: parseInt(score),
      count,
    }));
  }

  private async getRatingTrend(startDate: Date) {
    const ratings = await this.prisma.rating.findMany({
      where: { createdAt: { gte: startDate } },
      select: { createdAt: true },
    });

    return this.groupByDate(ratings, 'createdAt');
  }

  private async getAverageResponseTime(): Promise<number> {
    const claims = await this.prisma.claim.findMany({
      where: { confirmedAt: { not: null } },
      select: { createdAt: true, confirmedAt: true },
    });

    if (claims.length === 0) return 0;

    const responseTimes = claims.map(
      (claim) =>
        new Date(claim.confirmedAt!).getTime() -
        new Date(claim.createdAt).getTime(),
    );

    return (
      responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
    );
  }

  private async getSuccessRate(): Promise<number> {
    const [totalClaims, successfulClaims] = await Promise.all([
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: 'COMPLETED' } }),
    ]);

    if (totalClaims === 0) return 0;
    return (successfulClaims / totalClaims) * 100;
  }

  private async getUserSatisfaction(): Promise<number> {
    return this.getAverageRating();
  }

  private async getSystemUptime(): Promise<number> {
    // Simulate system uptime calculation
    return 99.9; // 99.9% uptime
  }

  private groupByDate(data: any[], dateField: string) {
    const grouped = data.reduce(
      (acc, item) => {
        const date = new Date(item[dateField]).toDateString();
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(grouped).map(([date, count]) => ({
      date,
      count,
    }));
  }
}
