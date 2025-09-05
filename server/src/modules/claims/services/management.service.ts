import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { ClaimStatus } from '@prisma/client';
import { ClaimHelper } from '../helpers/claim.helper';

interface UpdateClaimDto {
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
}

@Injectable()
export class ManagementService {
  constructor(private prisma: PrismaService) {}

  /**
   * Confirm a claim (donor action)
   */
  async confirmClaim(
    claimId: string,
    donorId: string,
    updateClaimDto: UpdateClaimDto,
  ) {
    const { confirmedQuantity, scheduledPickupTime, notes } = updateClaimDto;

    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        donation: {
          select: {
            id: true,
            donorId: true,
            status: true,
            quantity: true,
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    if (claim.donation.donorId !== donorId) {
      throw new BadRequestException(
        'You can only confirm claims for your donations',
      );
    }

    if (claim.donation.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Donation is not available for confirmation',
      );
    }

    if (claim.status !== ClaimStatus.PENDING) {
      throw new BadRequestException('Claim is not in pending status');
    }

    // Validate confirmed quantity
    if (confirmedQuantity && confirmedQuantity > claim.donation.quantity) {
      throw new BadRequestException(
        'Confirmed quantity cannot exceed available quantity',
      );
    }

    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
      // Update claim
      const updatedClaim = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.CONFIRMED,
          confirmedQuantity: confirmedQuantity || claim.requestedQuantity,
          scheduledPickupTime: scheduledPickupTime
            ? new Date(scheduledPickupTime)
            : null,
          notes: notes || claim.notes,
          confirmedAt: new Date(),
        },
        include: {
          donation: {
            include: {
              donor: {
                include: {
                  profile: true,
                },
              },
              address: true,
            },
          },
          claimant: {
            include: {
              profile: true,
            },
          },
        },
      });

      // Update donation status if all quantity is claimed
      const totalConfirmedQuantity = await tx.claim.aggregate({
        where: {
          donationId: claim.donationId,
          status: { in: [ClaimStatus.CONFIRMED, ClaimStatus.COMPLETED] },
        },
        _sum: { confirmedQuantity: true },
      });

      const totalConfirmed = totalConfirmedQuantity._sum.confirmedQuantity || 0;

      if (totalConfirmed >= claim.donation.quantity) {
        await tx.donation.update({
          where: { id: claim.donationId },
          data: { status: 'CLAIMED' },
        });
      }

      return updatedClaim;
    });

    return ClaimHelper.formatClaimForPublic(updatedClaim);
  }

  /**
   * Cancel a claim
   */
  async cancelClaim(claimId: string, userId: string, reason: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        donation: {
          select: {
            id: true,
            donorId: true,
            status: true,
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    // Check if user can cancel this claim
    const canManage = ClaimHelper.canUserManageClaim(
      claim as any,
      userId,
      'claimant',
    );
    if (!canManage.canManage) {
      const canManageAsDonor = ClaimHelper.canUserManageClaim(
        claim as any,
        userId,
        'donor',
      );
      if (!canManageAsDonor.canManage) {
        throw new BadRequestException(
          canManage.reason || 'You cannot cancel this claim',
        );
      }
    }

    if (claim.status === ClaimStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed claim');
    }

    if (claim.status === ClaimStatus.CANCELLED) {
      throw new BadRequestException('Claim is already cancelled');
    }

    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
      // Update claim
      const updatedClaim = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.CANCELLED,
          notes: reason,
        },
        include: {
          donation: {
            include: {
              donor: {
                include: {
                  profile: true,
                },
              },
              address: true,
            },
          },
          claimant: {
            include: {
              profile: true,
            },
          },
        },
      });

      // If donation was marked as claimed, revert it back to active
      if (claim.donation.status === 'CLAIMED') {
        const activeClaims = await tx.claim.count({
          where: {
            donationId: claim.donationId,
            status: { in: [ClaimStatus.PENDING, ClaimStatus.CONFIRMED] },
          },
        });

        if (activeClaims === 0) {
          await tx.donation.update({
            where: { id: claim.donationId },
            data: { status: 'ACTIVE' },
          });
        }
      }

      return updatedClaim;
    });

    return ClaimHelper.formatClaimForPublic(updatedClaim);
  }

  /**
   * Complete a claim
   */
  async completeClaim(claimId: string, userId: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        donation: {
          select: {
            id: true,
            donorId: true,
            status: true,
          },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    // Check if user can complete this claim
    const canManage = ClaimHelper.canUserManageClaim(
      claim as any,
      userId,
      'donor',
    );
    if (!canManage.canManage) {
      throw new BadRequestException(
        canManage.reason || 'You cannot complete this claim',
      );
    }

    if (claim.status !== ClaimStatus.CONFIRMED) {
      throw new BadRequestException(
        'Claim must be confirmed before completion',
      );
    }

    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
      // Update claim
      const updatedClaim = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.COMPLETED,
          completedAt: new Date(),
        },
        include: {
          donation: {
            include: {
              donor: {
                include: {
                  profile: true,
                },
              },
              address: true,
            },
          },
          claimant: {
            include: {
              profile: true,
            },
          },
        },
      });

      // Update donor statistics
      await tx.userProfile.update({
        where: { userId: claim.donation.donorId },
        data: {
          totalDonations: { increment: 1 },
        },
      });

      // Update claimant statistics
      await tx.userProfile.update({
        where: { userId: claim.claimantId },
        data: {
          totalClaims: { increment: 1 },
        },
      });

      return updatedClaim;
    });

    return ClaimHelper.formatClaimForPublic(updatedClaim);
  }

  /**
   * Get claim timeline
   */
  async getClaimTimeline(claimId: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    return ClaimHelper.calculateClaimTimeline(claim);
  }
}
