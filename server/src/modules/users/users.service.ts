import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: true,
        _count: {
          select: {
            donations: true,
            claims: true,
            receivedRatings: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const { profile, addresses } = updateProfileDto;

    const updateData: any = {};

    if (profile) {
      updateData.profile = {
        upsert: {
          create: profile,
          update: profile,
        },
      };
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        profile: true,
        addresses: true,
      },
    });

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async addAddress(userId: string, createAddressDto: CreateAddressDto) {
    const address = await this.prisma.address.create({
      data: {
        ...createAddressDto,
        userId,
      },
    });

    return address;
  }

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        receivedRatings: {
          where: { isPublic: true },
          include: {
            fromUser: {
              include: { profile: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // New methods for comprehensive profile analytics
  async getUserAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        donations: {
          include: {
            claims: {
              include: {
                claimant: {
                  include: { profile: true },
                },
              },
            },
            images: true,
          },
        },
        claims: {
          include: {
            donation: {
              include: {
                donor: {
                  include: { profile: true },
                },
                images: true,
              },
            },
            pickupAssignments: {
              include: {
                volunteer: {
                  include: { profile: true },
                },
              },
            },
          },
        },
        receivedRatings: {
          include: {
            fromUser: {
              include: { profile: true },
            },
          },
        },
        givenRatings: {
          include: {
            toUser: {
              include: { profile: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate analytics
    const analytics = {
      // Donation stats
      totalDonations: user.donations.length,
      activeDonations: user.donations.filter(d => d.status === 'ACTIVE').length,
      claimedDonations: user.donations.filter(d => d.status === 'CLAIMED').length,
      completedDonations: user.donations.filter(d => d.status === 'COMPLETED').length,
      expiredDonations: user.donations.filter(d => d.status === 'EXPIRED').length,
      cancelledDonations: user.donations.filter(d => d.status === 'CANCELLED').length,

      // Claim stats
      totalClaims: user.claims.length,
      pendingClaims: user.claims.filter(c => c.status === 'PENDING').length,
      confirmedClaims: user.claims.filter(c => c.status === 'CONFIRMED').length,
      scheduledClaims: user.claims.filter(c => c.status === 'SCHEDULED').length,
      completedClaims: user.claims.filter(c => c.status === 'COMPLETED').length,
      cancelledClaims: user.claims.filter(c => c.status === 'CANCELLED').length,

      // Rating stats
      averageRating: user.profile?.averageRating || 0,
      totalRatings: user.profile?.totalRatings || 0,
      receivedRatings: user.receivedRatings.length,
      givenRatings: user.givenRatings.length,

      // Impact metrics
      totalImpact: user.donations.reduce((sum, donation) => {
        const completedClaims = donation.claims.filter(c => c.status === 'COMPLETED');
        return sum + completedClaims.reduce((claimSum, claim) => 
          claimSum + (claim.confirmedQuantity || donation.quantity), 0
        );
      }, 0),

      // Recent activity
      recentDonations: user.donations
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),

      recentClaims: user.claims
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),

      // Profile completeness
      profileCompleteness: this.calculateProfileCompleteness(user),
    };

    return {
      user: {
        ...user,
        password: undefined,
      },
      analytics,
    };
  }

  async getUserDonations(userId: string, filters?: {
    status?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) {
    const where: any = { donorId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.createdAt.lte = new Date(filters.dateTo);
      }
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where,
        include: {
          claims: {
            include: {
              claimant: {
                include: { profile: true },
              },
              pickupAssignments: {
                include: {
                  volunteer: {
                    include: { profile: true },
                  },
                },
              },
            },
          },
          images: true,
          address: true,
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

  async getUserClaims(userId: string, filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) {
    const where: any = { claimantId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) {
        where.createdAt.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.createdAt.lte = new Date(filters.dateTo);
      }
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where,
        include: {
          donation: {
            include: {
              donor: {
                include: { profile: true },
              },
              images: true,
              address: true,
            },
          },
          pickupAssignments: {
            include: {
              volunteer: {
                include: { profile: true },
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

  private calculateProfileCompleteness(user: any): number {
    const fields = [
      user.profile?.firstName,
      user.profile?.lastName,
      user.profile?.displayName,
      user.profile?.avatar,
      user.profile?.bio,
      user.profile?.organizationName,
      user.addresses?.length > 0,
      user.profile?.serviceRadius,
      user.profile?.specializations?.length > 0,
    ];

    const completedFields = fields.filter(Boolean).length;
    return Math.round((completedFields / fields.length) * 100);
  }
} 