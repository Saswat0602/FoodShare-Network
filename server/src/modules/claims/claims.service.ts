import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { ClaimStatus } from '@prisma/client';
import { AnalyticsService } from './services/analytics.service';
import { ManagementService } from './services/management.service';
import { ClaimHelper } from './helpers/claim.helper';
import { DonationAnalyticsUpdaterService } from '../analytics/services/donation-analytics-updater.service';

interface UpdateClaimDto {
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
}

@Injectable()
export class ClaimsService {
  constructor(
    private prisma: PrismaService,
    private analyticsService: AnalyticsService,
    private managementService: ManagementService,
    private donationAnalyticsUpdater: DonationAnalyticsUpdaterService,
  ) {}

  async createClaim(userId: string, createClaimDto: CreateClaimDto) {
    const {
      donationId,
      requestedQuantity,
      preferredPickupTime,
      requirements,
      notes,
    } = createClaimDto;

    // Use transaction for atomic operation with optimized queries
    const claim = await this.prisma.$transaction(async (tx) => {
      // Get user role for validation
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Check if donation exists and is available with claims for role validation
      const donation = await tx.donation.findUnique({
        where: { id: donationId },
        include: {
          claims: {
            where: {
              claimantId: userId,
              status: { in: ['PENDING', 'CONFIRMED', 'SCHEDULED'] },
            },
            select: { id: true },
          },
        },
      });

      if (!donation) {
        throw new NotFoundException('Donation not found');
      }

      // Use ClaimHelper to validate if user can claim
      const canClaim = ClaimHelper.canUserClaimDonation(
        donation,
        userId,
        user.role,
      );
      if (!canClaim.canClaim) {
        throw new BadRequestException(canClaim.reason);
      }

      // Create claim with optimized includes
      const newClaim = await tx.claim.create({
        data: {
          donationId,
          claimantId: userId,
          requestedQuantity,
          preferredPickupTime,
          requirements,
          notes,
          status: ClaimStatus.PENDING,
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
              donor: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                      displayName: true,
                      avatar: true,
                      organizationName: true,
                    },
                  },
                },
              },
              address: {
                select: {
                  id: true,
                  street: true,
                  city: true,
                  state: true,
                  country: true,
                  postalCode: true,
                  latitude: true,
                  longitude: true,
                  landmark: true,
                  instructions: true,
                },
              },
            },
          },
          claimant: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      // Update donation claim count atomically
      await tx.donation.update({
        where: { id: donationId },
        data: { claimCount: { increment: 1 } },
      });

      return newClaim;
    });

    // Update analytics (outside transaction to avoid blocking)
    try {
      await this.donationAnalyticsUpdater.updateOnClaimCreated();
      await this.donationAnalyticsUpdater.updateUserAnalyticsOnClaim(userId);
    } catch (error) {
      console.error('⚠️ Failed to update analytics:', error);
      // Don't fail the claim creation if analytics update fails
    }

    return claim;
  }

  async getUserClaims(
    userId: string,
    role: 'claimant' | 'donor',
    filters: {
      page?: number;
      limit?: number;
      status?: ClaimStatus;
    } = {},
  ) {
    return this.analyticsService.getUserClaims(userId, role, filters);
  }

  async getClaimById(claimId: string) {
    return this.analyticsService.getClaimById(claimId);
  }

  async confirmClaim(
    claimId: string,
    donorId: string,
    updateClaimDto: UpdateClaimDto,
  ) {
    return this.managementService.confirmClaim(
      claimId,
      donorId,
      updateClaimDto,
    );
  }

  async cancelClaim(claimId: string, userId: string, reason: string) {
    return this.managementService.cancelClaim(claimId, userId, reason);
  }

  async completeClaim(claimId: string, userId: string) {
    return this.managementService.completeClaim(claimId, userId);
  }

  // Get claim statistics (with userId parameter)
  async getClaimStats(userId?: string) {
    if (userId) {
      return this.analyticsService.getClaimStats(userId);
    }

    // Get global claim statistics (without userId parameter)
    const [totalClaims, pendingClaims, completedClaims] = await Promise.all([
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: ClaimStatus.PENDING } }),
      this.prisma.claim.count({ where: { status: ClaimStatus.COMPLETED } }),
    ]);

    return {
      totalClaims,
      pendingClaims,
      completedClaims,
      successRate: totalClaims > 0 ? (completedClaims / totalClaims) * 100 : 0,
    };
  }

  // NEW: Get claim timeline
  async getClaimTimeline(claimId: string) {
    // For now, return a mock timeline since ClaimTimeline model might not exist
    // In a real implementation, you would query the actual timeline table
    return [
      {
        id: '1',
        claimId,
        action: 'CREATED',
        status: 'PENDING',
        performedBy: 'system',
        notes: 'Claim created',
        timestamp: new Date().toISOString(),
      },
    ];
  }

  // NEW: Search claims
  async searchClaims(searchFilters: any) {
    const { q, status, page = 1, limit = 20 } = searchFilters;

    const where: any = {};

    if (q) {
      where.OR = [
        { donation: { title: { contains: q, mode: 'insensitive' } } },
        { donation: { description: { contains: q, mode: 'insensitive' } } },
        { notes: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where,
        include: {
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
              donor: {
                select: {
                  id: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                      displayName: true,
                    },
                  },
                },
              },
            },
          },
          claimant: {
            select: {
              id: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                },
              },
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
