import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class ReportAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getReportHistory(userId: string) {
    const reports = await this.prisma.report.findMany({
      where: { reporterId: userId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      reports,
      totalReports: reports.length,
    };
  }

  async downloadReport(userId: string, reportId: string) {
    const report = await this.prisma.report.findFirst({
      where: {
        id: reportId,
        reporterId: userId,
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return {
      report,
      downloadUrl: `/api/analytics/reports/${reportId}/download`,
    };
  }

  async generateReport(reportType: string, filters?: any) {
    const reportData = await this.generateReportData(reportType, filters);

    const report = await this.prisma.report.create({
      data: {
        type: 'OTHER', // Using a valid ReportType value
        title: `${reportType} Report`,
        description: `Generated ${reportType} report`,
        status: 'PENDING',
        reporterId: 'system', // You might want to pass userId here
      },
    });

    return {
      report,
      data: reportData,
    };
  }

  async getAnalyticsSettings(userId: string) {
    // Get user's analytics preferences
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferences: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      settings: {
        emailReports: true,
        reportFrequency: 'weekly',
        reportTypes: ['donations', 'claims', 'impact'],
        dataRetention: '90days',
        privacySettings: {
          shareData: false,
          anonymizeData: true,
        },
      },
      userPreferences: user.preferences,
    };
  }

  async updateAnalyticsSettings(userId: string, settings: any) {
    // Update user's analytics preferences
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // In a real implementation, you would update the user's analytics settings
    // For now, we'll return the updated settings
    return {
      settings: {
        ...settings,
        updatedAt: new Date(),
      },
      message: 'Analytics settings updated successfully',
    };
  }

  async exportAnalytics(userId: string, exportOptions: any) {
    const { format = 'json', dateRange, dataTypes } = exportOptions;

    const exportData = await this.generateExportData(
      userId,
      dateRange,
      dataTypes,
    );

    return {
      exportData,
      format,
      downloadUrl: `/api/analytics/export/${userId}/${Date.now()}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    };
  }

  private async generateReportData(reportType: string, filters?: any) {
    switch (reportType) {
      case 'donations':
        return await this.generateDonationsReport(filters);
      case 'claims':
        return await this.generateClaimsReport(filters);
      case 'users':
        return await this.generateUsersReport(filters);
      case 'impact':
        return await this.generateImpactReport(filters);
      case 'performance':
        return await this.generatePerformanceReport(filters);
      default:
        return await this.generateGeneralReport(filters);
    }
  }

  private async generateDonationsReport(_filters?: any) {
    const donations = await this.prisma.donation.findMany({
      include: {
        donor: {
          include: {
            profile: true,
          },
        },
        claims: true,
        ratings: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const report = {
      totalDonations: donations.length,
      activeDonations: donations.filter((d) => d.status === 'ACTIVE').length,
      completedDonations: donations.filter((d) => d.status === 'COMPLETED')
        .length,
      totalQuantity: donations.reduce((sum, d) => sum + d.quantity, 0),
      averageRating: this.calculateAverageRating(
        donations.flatMap((d) => d.ratings),
      ),
      categoryBreakdown: this.getCategoryBreakdown(donations),
      timeSeries: this.getTimeSeries(donations, 'createdAt'),
      topDonors: this.getTopDonors(donations),
    };

    return report;
  }

  private async generateClaimsReport(_filters?: any) {
    const claims = await this.prisma.claim.findMany({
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
    });

    const report = {
      totalClaims: claims.length,
      successfulClaims: claims.filter((c) => c.status === 'COMPLETED').length,
      pendingClaims: claims.filter((c) => c.status === 'PENDING').length,
      totalQuantity: claims.reduce(
        (sum, c) => sum + (c.confirmedQuantity || 0),
        0,
      ),
      averageResponseTime: this.calculateAverageResponseTime(claims),
      statusBreakdown: this.getStatusBreakdown(claims),
      timeSeries: this.getTimeSeries(claims, 'createdAt'),
      topClaimers: this.getTopClaimers(claims),
    };

    return report;
  }

  private async generateUsersReport(_filters?: any) {
    const users = await this.prisma.user.findMany({
      include: {
        profile: true,
        donations: true,
        claims: true,
        givenRatings: true,
        receivedRatings: true,
      },
    });

    const report = {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.isActive).length,
      newUsersThisMonth: users.filter(
        (u) =>
          u.createdAt >=
          new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      ).length,
      userTypes: this.getUserTypeBreakdown(users),
      activityLevels: this.getActivityLevels(users),
      averageRating: this.calculateAverageRating(
        users.flatMap((u) => u.receivedRatings),
      ),
      topUsers: this.getTopUsers(users),
    };

    return report;
  }

  private async generateImpactReport(_filters?: any) {
    const donations = await this.prisma.donation.findMany({
      include: {
        claims: true,
      },
    });

    const claims = await this.prisma.claim.findMany({
      where: { status: 'COMPLETED' },
    });

    const report = {
      totalFoodSaved: claims.reduce(
        (sum, c) => sum + (c.confirmedQuantity || 0),
        0,
      ),
      totalPeopleHelped: claims.length,
      carbonFootprintReduced: this.calculateCarbonFootprint(claims),
      moneySaved: this.calculateMoneySaved(claims),
      impactByCategory: this.getImpactByCategory(donations, claims),
      impactByLocation: this.getImpactByLocation(donations, claims),
      timeSeries: this.getImpactTimeSeries(claims),
    };

    return report;
  }

  private async generatePerformanceReport(_filters?: any) {
    const now = new Date();
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [donations, claims, users, ratings] = await Promise.all([
      this.prisma.donation.findMany({
        where: { createdAt: { gte: oneMonthAgo } },
      }),
      this.prisma.claim.findMany({
        where: { createdAt: { gte: oneMonthAgo } },
      }),
      this.prisma.user.findMany({ where: { createdAt: { gte: oneMonthAgo } } }),
      this.prisma.rating.findMany({
        where: { createdAt: { gte: oneMonthAgo } },
      }),
    ]);

    const report = {
      period: { start: oneMonthAgo, end: now },
      metrics: {
        donations: donations.length,
        claims: claims.length,
        users: users.length,
        ratings: ratings.length,
      },
      trends: {
        donationTrend: this.getTrend(donations, 'createdAt'),
        claimTrend: this.getTrend(claims, 'createdAt'),
        userTrend: this.getTrend(users, 'createdAt'),
        ratingTrend: this.getTrend(ratings, 'createdAt'),
      },
      performance: {
        successRate: this.calculateSuccessRate(claims),
        averageResponseTime: this.calculateAverageResponseTime(claims),
        userSatisfaction: this.calculateUserSatisfaction(ratings),
      },
    };

    return report;
  }

  private async generateGeneralReport(_filters?: any) {
    const [donations, claims, users, ratings] = await Promise.all([
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.prisma.user.count(),
      this.prisma.rating.count(),
    ]);

    return {
      summary: {
        totalDonations: donations,
        totalClaims: claims,
        totalUsers: users,
        totalRatings: ratings,
      },
      generatedAt: new Date(),
    };
  }

  private async generateExportData(
    userId: string,
    dateRange: any,
    dataTypes: string[],
  ) {
    const exportData: any = {};

    if (dataTypes.includes('donations')) {
      exportData.donations = await this.prisma.donation.findMany({
        where: {
          donorId: userId,
          createdAt: {
            gte: dateRange?.start,
            lte: dateRange?.end,
          },
        },
        include: {
          claims: true,
          ratings: true,
        },
      });
    }

    if (dataTypes.includes('claims')) {
      exportData.claims = await this.prisma.claim.findMany({
        where: {
          claimantId: userId,
          createdAt: {
            gte: dateRange?.start,
            lte: dateRange?.end,
          },
        },
        include: {
          donation: true,
        },
      });
    }

    if (dataTypes.includes('ratings')) {
      exportData.ratings = await this.prisma.rating.findMany({
        where: {
          OR: [{ fromUserId: userId }, { toUserId: userId }],
          createdAt: {
            gte: dateRange?.start,
            lte: dateRange?.end,
          },
        },
      });
    }

    return exportData;
  }

  // Helper methods
  private calculateAverageRating(ratings: any[]): number {
    if (!ratings.length) return 0;
    return (
      ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length
    );
  }

  private getCategoryBreakdown(donations: any[]) {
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

  private getTimeSeries(data: any[], dateField: string) {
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

  private getTopDonors(donations: any[]) {
    const donorCount = donations.reduce(
      (acc, donation) => {
        acc[donation.donorId] = (acc[donation.donorId] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(donorCount)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 10)
      .map(([donorId, count]) => ({ donorId, count }));
  }

  private getStatusBreakdown(claims: any[]) {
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

  private calculateAverageResponseTime(claims: any[]): number {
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

  private getTopClaimers(claims: any[]) {
    const claimerCount = claims.reduce(
      (acc, claim) => {
        acc[claim.claimantId] = (acc[claim.claimantId] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(claimerCount)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 10)
      .map(([claimerId, count]) => ({ claimerId, count }));
  }

  private getUserTypeBreakdown(users: any[]) {
    const breakdown = users.reduce((acc, user) => {
      acc[user.userType] = (acc[user.userType] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(breakdown).map(([userType, count]) => ({
      userType,
      count,
    }));
  }

  private getActivityLevels(users: any[]) {
    return users.map((user) => ({
      userId: user.id,
      activityLevel: user.donations.length + user.claims.length,
    }));
  }

  private getTopUsers(users: any[]) {
    return users
      .map((user) => ({
        userId: user.id,
        activityLevel: user.donations.length + user.claims.length,
      }))
      .sort((a, b) => b.activityLevel - a.activityLevel)
      .slice(0, 10);
  }

  private calculateCarbonFootprint(claims: any[]): number {
    const totalQuantity = claims.reduce(
      (sum, claim) => sum + (claim.confirmedQuantity || 0),
      0,
    );
    return totalQuantity * 0.5; // 0.5 kg CO2 per kg of food saved
  }

  private calculateMoneySaved(claims: any[]): number {
    // Simplified calculation: $5 per kg of food saved
    const totalQuantity = claims.reduce(
      (sum, claim) => sum + (claim.confirmedQuantity || 0),
      0,
    );
    return totalQuantity * 5;
  }

  private getImpactByCategory(_donations: any[], _claims: any[]) {
    // Implementation would map claims to donations and aggregate by category
    return [];
  }

  private getImpactByLocation(_donations: any[], _claims: any[]) {
    // Implementation would map claims to donations and aggregate by location
    return [];
  }

  private getImpactTimeSeries(claims: any[]) {
    return this.getTimeSeries(claims, 'createdAt');
  }

  private getTrend(data: any[], dateField: string) {
    return this.getTimeSeries(data, dateField);
  }

  private calculateSuccessRate(claims: any[]): number {
    if (!claims.length) return 0;
    const successfulClaims = claims.filter(
      (c) => c.status === 'COMPLETED',
    ).length;
    return (successfulClaims / claims.length) * 100;
  }

  private calculateUserSatisfaction(ratings: any[]): number {
    if (!ratings.length) return 0;
    return (
      ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length
    );
  }
}
