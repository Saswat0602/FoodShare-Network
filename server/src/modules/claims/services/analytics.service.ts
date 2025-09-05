import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { ClaimStatus } from '@prisma/client';
import { ClaimHelper, ClaimStats } from '../helpers/claim.helper';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get user claims with pagination
   */
  async getUserClaims(
    userId: string,
    role: 'claimant' | 'donor',
    filters: {
      page?: number;
      limit?: number;
      status?: ClaimStatus;
    } = {},
  ) {
    const { page = 1, limit = 20, status } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (role === 'claimant') {
      where.claimantId = userId;
    } else if (role === 'donor') {
      where.donation = { donorId: userId };
    }

    if (status) {
      where.status = status;
    }

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where,
        include: {
          donation: {
            include: {
              donor: {
                include: {
                  profile: true,
                },
              },
              address: true,
              images: {
                take: 1,
              },
            },
          },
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
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.claim.count({ where }),
    ]);

    return {
      claims: claims.map((claim) => ClaimHelper.formatClaimForPublic(claim)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get claim by ID with full details
   */
  async getClaimById(claimId: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        donation: {
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
            address: true,
            images: {
              orderBy: { order: 'asc' },
            },
          },
        },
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
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    return ClaimHelper.formatClaimForPublic(claim);
  }

  /**
   * Get claim statistics for a user
   */
  async getClaimStats(userId: string) {
    const [claimantClaims, donorClaims] = await Promise.all([
      this.prisma.claim.findMany({
        where: { claimantId: userId },
        include: {
          donation: true,
        },
      }),
      this.prisma.claim.findMany({
        where: {
          donation: { donorId: userId },
        },
        include: {
          donation: true,
        },
      }),
    ]);

    const claimantStats = ClaimHelper.calculateClaimStats(claimantClaims);
    const donorStats = ClaimHelper.calculateClaimStats(donorClaims);

    return {
      asClaimant: claimantStats,
      asDonor: donorStats,
      combined: {
        totalClaims: claimantStats.totalClaims + donorStats.totalClaims,
        totalValue: claimantStats.totalValue + donorStats.totalValue,
        averageSuccessRate:
          (claimantStats.successRate + donorStats.successRate) / 2,
      },
    };
  }

  /**
   * Get claim trends and insights
   */
  async getClaimTrends(userId?: string, timeRange: string = '30d') {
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
      where.OR = [{ claimantId: userId }, { donation: { donorId: userId } }];
    }

    const claims = await this.prisma.claim.findMany({
      where,
      include: {
        donation: true,
      },
    });

    // Calculate trends
    const trends = {
      totalClaims: claims.length,
      statusBreakdown: this.getStatusBreakdown(claims),
      dailyTrends: this.getDailyTrends(claims, startDate, now),
      averageResponseTime: this.calculateAverageResponseTime(claims),
      topCategories: this.getTopCategories(claims),
      successRate: this.calculateSuccessRate(claims),
    };

    return trends;
  }

  /**
   * Get status breakdown
   */
  private getStatusBreakdown(claims: any[]) {
    const breakdown: { [key: string]: number } = {};

    claims.forEach((claim) => {
      const status = claim.status;
      breakdown[status] = (breakdown[status] || 0) + 1;
    });

    return breakdown;
  }

  /**
   * Get daily trends
   */
  private getDailyTrends(claims: any[], startDate: Date, endDate: Date) {
    const dailyData: { [key: string]: { claims: number; completed: number } } =
      {};

    // Initialize all days
    for (
      let d = new Date(startDate);
      d <= endDate;
      d.setDate(d.getDate() + 1)
    ) {
      const dateKey = d.toISOString().split('T')[0];
      dailyData[dateKey] = { claims: 0, completed: 0 };
    }

    // Fill in actual data
    claims.forEach((claim) => {
      const dateKey = claim.createdAt.toISOString().split('T')[0];
      if (dailyData[dateKey]) {
        dailyData[dateKey].claims += 1;
        if (claim.status === 'COMPLETED') {
          dailyData[dateKey].completed += 1;
        }
      }
    });

    return dailyData;
  }

  /**
   * Calculate average response time
   */
  private calculateAverageResponseTime(claims: any[]): number {
    const respondedClaims = claims.filter(
      (c) => c.status === 'CONFIRMED' || c.status === 'COMPLETED',
    );

    let totalResponseTime = 0;
    let responseCount = 0;

    respondedClaims.forEach((claim) => {
      if (claim.confirmedAt && claim.createdAt) {
        const responseTime =
          new Date(claim.confirmedAt).getTime() -
          new Date(claim.createdAt).getTime();
        totalResponseTime += responseTime;
        responseCount++;
      }
    });

    return responseCount > 0 ? totalResponseTime / responseCount : 0;
  }

  /**
   * Get top categories
   */
  private getTopCategories(claims: any[]) {
    const categoryCount: { [key: string]: number } = {};

    claims.forEach((claim) => {
      const category = claim.donation?.category;
      if (category) {
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      }
    });

    return Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }));
  }

  /**
   * Calculate success rate
   */
  private calculateSuccessRate(claims: any[]): number {
    if (claims.length === 0) return 0;

    const successfulClaims = claims.filter(
      (c) => c.status === 'COMPLETED' || c.status === 'CONFIRMED',
    ).length;

    return (successfulClaims / claims.length) * 100;
  }
}
