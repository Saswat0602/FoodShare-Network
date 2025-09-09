import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { DonationHelper, DonationStats } from '../helpers/donation.helper';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get donation statistics for a user
   */
  async getDonationStats(userId: string) {
    const [donations, claims] = await Promise.all([
      this.prisma.donation.findMany({
        where: { donorId: userId },
        include: {
          claims: {
            include: {
              claimant: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.claim.findMany({
        where: { claimantId: userId },
        include: {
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
      }),
    ]);

    return DonationHelper.calculateDonationStats(donations, claims);
  }

  /**
   * Get donation by ID with full details
   */
  async getDonationById(id: string, userId?: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      include: {
        donor: {
          include: {
            profile: true,
            addresses: true,
          },
        },
        images: {
          orderBy: { order: 'asc' },
        },
        claims: {
          include: {
            claimant: {
              include: {
                profile: true,
              },
            },
            pickupAssignments: {
              include: {
                volunteer: {
                  include: {
                    profile: true,
                  },
                },
              },
            },
          },
        },
        address: true,
      },
    });

    if (!donation) {
      throw new Error('Donation not found');
    }

    // Check if user can view this donation
    // Only restrict access if donation is not ACTIVE and user is not the donor
    if (donation.status !== 'ACTIVE' && userId && donation.donorId !== userId) {
      throw new Error('Donation not available');
    }

    return {
      success: true,
      donation: DonationHelper.formatDonationForPublic(donation),
    };
  }

  /**
   * Get user donations with pagination
   */
  async getUserDonations(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      status?: string;
    },
  ) {
    const page = filters?.page || 1;
    const limit = parseInt(String(filters?.limit || 10), 10);
    const skip = (page - 1) * limit;

    const where: any = { donorId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where,
        include: {
          images: {
            orderBy: { order: 'asc' },
          },
          claims: {
            include: {
              claimant: {
                include: {
                  profile: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.donation.count({ where }),
    ]);

    return {
      success: true,
      donations: donations.map((donation) =>
        DonationHelper.formatDonationForPublic(donation),
      ),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get donation trends and insights
   */
  async getDonationTrends(userId?: string, timeRange: string = '30d') {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const where: any = {
      createdAt: { gte: startDate },
    };

    if (userId) {
      where.donorId = userId;
    }

    const donations = await this.prisma.donation.findMany({
      where,
      include: {
        claims: true,
      },
    });

    // Calculate trends
    const trends = {
      totalDonations: donations.length,
      totalClaims: donations.reduce((sum, d) => sum + d.claims.length, 0),
      categoryBreakdown: this.getCategoryBreakdown(donations),
      statusBreakdown: this.getStatusBreakdown(donations),
      dailyTrends: this.getDailyTrends(donations, startDate, now),
      averageDonationValue: this.calculateAverageDonationValue(donations),
    };

    return trends;
  }

  /**
   * Get category breakdown
   */
  private getCategoryBreakdown(donations: any[]) {
    const breakdown: { [key: string]: number } = {};

    donations.forEach((donation) => {
      const category = donation.category;
      breakdown[category] = (breakdown[category] || 0) + 1;
    });

    return breakdown;
  }

  /**
   * Get status breakdown
   */
  private getStatusBreakdown(donations: any[]) {
    const breakdown: { [key: string]: number } = {};

    donations.forEach((donation) => {
      const status = donation.status;
      breakdown[status] = (breakdown[status] || 0) + 1;
    });

    return breakdown;
  }

  /**
   * Get daily trends
   */
  private getDailyTrends(donations: any[], startDate: Date, endDate: Date) {
    const dailyData: { [key: string]: { donations: number; claims: number } } =
      {};

    // Initialize all days
    for (
      let d = new Date(startDate);
      d <= endDate;
      d.setDate(d.getDate() + 1)
    ) {
      const dateKey = d.toISOString().split('T')[0];
      dailyData[dateKey] = { donations: 0, claims: 0 };
    }

    // Fill in actual data
    donations.forEach((donation) => {
      const dateKey = donation.createdAt.toISOString().split('T')[0];
      if (dailyData[dateKey]) {
        dailyData[dateKey].donations += 1;
        dailyData[dateKey].claims += donation.claims.length;
      }
    });

    return dailyData;
  }

  /**
   * Calculate average donation value
   */
  private calculateAverageDonationValue(donations: any[]): number {
    const pricedDonations = donations.filter((d) => d.price && d.price > 0);
    if (pricedDonations.length === 0) return 0;

    const totalValue = pricedDonations.reduce((sum, d) => sum + d.price, 0);
    return totalValue / pricedDonations.length;
  }
}
