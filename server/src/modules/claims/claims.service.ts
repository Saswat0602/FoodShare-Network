import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { ClaimStatus } from '@prisma/client';
import { AnalyticsService } from './services/analytics.service';
import { ManagementService } from './services/management.service';
import { ClaimHelper } from './helpers/claim.helper';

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
  ) {}

  async createClaim(userId: string, createClaimDto: CreateClaimDto) {
    const { donationId, requestedQuantity, preferredPickupTime, requirements, notes } = createClaimDto;

    // Use transaction for atomic operation with optimized queries
    const claim = await this.prisma.$transaction(async (tx) => {
      // Check if donation exists and is available with minimal data
      const donation = await tx.donation.findUnique({
        where: { id: donationId },
        select: {
          id: true,
          status: true,
          donorId: true,
          title: true,
        },
      });

      if (!donation) {
        throw new NotFoundException('Donation not found');
      }

      if (donation.status !== 'ACTIVE') {
        throw new BadRequestException('Donation is not available for claiming');
      }

      // Check if user has already claimed this donation with optimized query
      const existingClaim = await tx.claim.findFirst({
        where: {
          donationId,
          claimantId: userId,
          status: { in: ['PENDING', 'CONFIRMED', 'SCHEDULED'] },
        },
        select: { id: true },
      });

      if (existingClaim) {
        throw new BadRequestException('You have already claimed this donation');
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

    return claim;
  }

  async getUserClaims(userId: string, role: 'claimant' | 'donor', filters: {
    page?: number;
    limit?: number;
    status?: ClaimStatus;
  } = {}) {
    return this.analyticsService.getUserClaims(userId, role, filters);
  }

  async getClaimById(claimId: string) {
    return this.analyticsService.getClaimById(claimId);
  }

  async confirmClaim(claimId: string, donorId: string, updateClaimDto: UpdateClaimDto) {
    return this.managementService.confirmClaim(claimId, donorId, updateClaimDto);
  }

  async cancelClaim(claimId: string, userId: string, reason: string) {
    return this.managementService.cancelClaim(claimId, userId, reason);
  }

  async completeClaim(claimId: string, userId: string) {
    return this.managementService.completeClaim(claimId, userId);
  }

  async getClaimStats(userId: string) {
    return this.analyticsService.getClaimStats(userId);
  }
} 