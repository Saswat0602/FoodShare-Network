import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { ProfileHelper } from '../helpers/profile.helper';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get comprehensive user analytics
   */
  async getUserAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        achievements: {
          orderBy: { unlockedAt: 'desc' },
        },
        badges: {
          orderBy: { earnedAt: 'desc' },
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 30,
        },
        followers: true,
        following: true,
        donations: {
          where: {
            status: { in: ['COMPLETED', 'ACTIVE'] },
          },
        },
        claims: {
          where: {
            status: { in: ['COMPLETED', 'CONFIRMED'] },
          },
        },
        givenRatings: true,
        receivedRatings: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const analytics = ProfileHelper.calculateUserAnalytics(user);

    return {
      user: {
        ...user,
        password: undefined,
      },
      analytics,
    };
  }

  /**
   * Get user donations with pagination
   */
  async getUserDonations(
    userId: string,
    filters?: {
      status?: string;
      category?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { donorId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where,
        include: {
          images: true,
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
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user claims with pagination
   */
  async getUserClaims(
    userId: string,
    filters?: {
      status?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { claimantId: userId };

    if (filters?.status) {
      where.status = filters.status;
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
              images: true,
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
      claims,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
