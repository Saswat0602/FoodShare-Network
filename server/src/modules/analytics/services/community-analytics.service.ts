import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class CommunityAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getCommunityAnalytics() {
    const analytics = {
      overview: await this.getCommunityOverview(),
      trends: await this.getCommunityTrends(),
      topContributors: await this.getTopContributors(),
      events: await this.getCommunityEvents(),
    };

    return analytics;
  }

  async getCommunityOverview() {
    const [
      totalUsers,
      totalDonations,
      totalClaims,
      totalRatings,
      activeUsers,
      newUsersThisMonth,
      totalFoodSaved,
      totalCarbonSaved,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.prisma.rating.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      this.getTotalFoodSaved(),
      this.getTotalCarbonSaved(),
    ]);

    return {
      totalUsers,
      totalDonations,
      totalClaims,
      totalRatings,
      activeUsers,
      newUsersThisMonth,
      totalFoodSaved,
      totalCarbonSaved,
      averageRating: await this.getAverageRating(),
      successRate: await this.getSuccessRate(),
    };
  }

  async getCommunityTrends() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [donationTrend, claimTrend, userTrend, ratingTrend] =
      await Promise.all([
        this.getTrendData('donation', thirtyDaysAgo),
        this.getTrendData('claim', thirtyDaysAgo),
        this.getTrendData('user', thirtyDaysAgo),
        this.getTrendData('rating', thirtyDaysAgo),
      ]);

    return {
      donationTrend,
      claimTrend,
      userTrend,
      ratingTrend,
      categoryTrend: await this.getCategoryTrend(),
      locationTrend: await this.getLocationTrend(),
    };
  }

  async getTopContributors() {
    const topDonors = await this.prisma.user.findMany({
      where: {
        donations: { some: {} },
      },
      include: {
        donations: {
          include: {
            claims: true,
          },
        },
        profile: true,
      },
      orderBy: {
        donations: {
          _count: 'desc',
        },
      },
      take: 10,
    });

    const topClaimers = await this.prisma.user.findMany({
      where: {
        claims: { some: {} },
      },
      include: {
        claims: true,
        profile: true,
      },
      orderBy: {
        claims: {
          _count: 'desc',
        },
      },
      take: 10,
    });

    const topRatedUsers = await this.prisma.user.findMany({
      where: {
        receivedRatings: { some: {} },
      },
      include: {
        receivedRatings: true,
        profile: true,
      },
      orderBy: {
        receivedRatings: {
          _count: 'desc',
        },
      },
      take: 10,
    });

    return {
      topDonors: topDonors.map((user) => ({
        ...user,
        totalDonations: user.donations.length,
        totalClaims: user.donations.reduce(
          (sum, donation) => sum + donation.claims.length,
          0,
        ),
      })),
      topClaimers: topClaimers.map((user) => ({
        ...user,
        totalClaims: user.claims.length,
      })),
      topRatedUsers: topRatedUsers.map((user) => ({
        ...user,
        averageRating:
          user.receivedRatings.length > 0
            ? user.receivedRatings.reduce(
                (sum, rating) => sum + rating.score,
                0,
              ) / user.receivedRatings.length
            : 0,
        totalRatings: user.receivedRatings.length,
      })),
    };
  }

  async getCommunityEvents() {
    // Get recent community activities
    const recentDonations = await this.prisma.donation.findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      include: {
        donor: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const recentClaims = await this.prisma.claim.findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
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
      take: 20,
    });

    const recentRatings = await this.prisma.rating.findMany({
      where: {
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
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
      take: 20,
    });

    return {
      recentDonations,
      recentClaims,
      recentRatings,
      totalEvents:
        recentDonations.length + recentClaims.length + recentRatings.length,
    };
  }

  // Helper methods
  private async getTotalFoodSaved(): Promise<number> {
    const claims = await this.prisma.claim.findMany({
      where: { status: 'COMPLETED' },
      select: { confirmedQuantity: true },
    });

    return claims.reduce(
      (sum, claim) => sum + (claim.confirmedQuantity || 0),
      0,
    );
  }

  private async getTotalCarbonSaved(): Promise<number> {
    const foodSaved = await this.getTotalFoodSaved();
    // Simplified calculation: 0.5 kg CO2 per kg of food saved
    return foodSaved * 0.5;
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

  private async getSuccessRate(): Promise<number> {
    const [totalClaims, completedClaims] = await Promise.all([
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: 'COMPLETED' } }),
    ]);

    if (totalClaims === 0) return 0;
    return (completedClaims / totalClaims) * 100;
  }

  private async getTrendData(entity: string, since: Date) {
    let data;

    switch (entity) {
      case 'donation':
        data = await this.prisma.donation.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true },
        });
        break;
      case 'claim':
        data = await this.prisma.claim.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true },
        });
        break;
      case 'user':
        data = await this.prisma.user.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true },
        });
        break;
      case 'rating':
        data = await this.prisma.rating.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true },
        });
        break;
      default:
        return [];
    }

    return this.groupByDate(data, 'createdAt');
  }

  private async getCategoryTrend() {
    const donations = await this.prisma.donation.findMany({
      select: { category: true },
    });

    const categoryCount = donations.reduce(
      (acc, donation) => {
        acc[donation.category] = (acc[donation.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .map(([category, count]) => ({ category, count }));
  }

  private async getLocationTrend() {
    const donations = await this.prisma.donation.findMany({
      include: {
        address: true,
      },
    });

    const locationCount = donations.reduce(
      (acc, donation) => {
        const city = donation.address?.city || 'Unknown';
        acc[city] = (acc[city] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(locationCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([location, count]) => ({ location, count }));
  }

  private groupByDate(data: any[], dateField: string) {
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
}
