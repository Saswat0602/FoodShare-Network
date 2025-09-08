import { Claim, ClaimStatus, User, Donation } from '@prisma/client';

export interface ClaimStats {
  totalClaims: number;
  pendingClaims: number;
  confirmedClaims: number;
  completedClaims: number;
  cancelledClaims: number;
  successRate: number;
  averageResponseTime: number;
  totalValue: number;
}

export interface ClaimValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ClaimHelper {
  /**
   * Validate claim data before creation
   */
  static validateClaimData(data: any): ClaimValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!data.donationId) {
      errors.push('Donation ID is required');
    }

    if (!data.requestedQuantity || data.requestedQuantity <= 0) {
      errors.push('Requested quantity must be greater than 0');
    }

    if (data.preferredPickupTime) {
      const pickupTime = new Date(data.preferredPickupTime);
      const now = new Date();

      if (pickupTime <= now) {
        errors.push('Preferred pickup time must be in the future');
      }

      // Check if pickup time is within reasonable range (e.g., 30 days)
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

      if (pickupTime > thirtyDaysFromNow) {
        warnings.push('Pickup time is more than 30 days in the future');
      }
    }

    if (data.notes && data.notes.length > 500) {
      errors.push('Notes cannot exceed 500 characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Calculate claim statistics
   */
  static calculateClaimStats(claims: any[]): ClaimStats {
    const totalClaims = claims.length;
    const pendingClaims = claims.filter((c) => c.status === 'PENDING').length;
    const confirmedClaims = claims.filter(
      (c) => c.status === 'CONFIRMED',
    ).length;
    const completedClaims = claims.filter(
      (c) => c.status === 'COMPLETED',
    ).length;
    const cancelledClaims = claims.filter(
      (c) => c.status === 'CANCELLED',
    ).length;

    const successRate =
      totalClaims > 0
        ? ((completedClaims + confirmedClaims) / totalClaims) * 100
        : 0;

    // Calculate average response time (time from claim to confirmation)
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

    const averageResponseTime =
      responseCount > 0 ? totalResponseTime / responseCount : 0;

    // Calculate total value of completed claims
    const totalValue = claims
      .filter((c) => c.status === 'COMPLETED')
      .reduce((sum, claim) => {
        const donation = claim.donation;
        if (donation && donation.price && donation.price > 0) {
          return (
            sum +
            donation.price *
              (claim.confirmedQuantity || claim.requestedQuantity)
          );
        }
        return sum;
      }, 0);

    return {
      totalClaims,
      pendingClaims,
      confirmedClaims,
      completedClaims,
      cancelledClaims,
      successRate,
      averageResponseTime,
      totalValue,
    };
  }

  /**
   * Check if user can claim a donation
   */
  static canUserClaimDonation(
    donation: any,
    userId: string,
    userRole?: string,
  ): { canClaim: boolean; reason?: string; needsRoleChange?: boolean } {
    // Check if donation is active
    if (donation.status !== 'ACTIVE') {
      return {
        canClaim: false,
        reason: 'Donation is not available for claiming',
      };
    }

    // Check if user is the donor
    if (donation.donorId === userId) {
      return { canClaim: false, reason: 'You cannot claim your own donation' };
    }

    // Check user role - only RECIPIENT and BOTH can claim donations
    if (userRole && !['RECIPIENT', 'BOTH'].includes(userRole)) {
      return {
        canClaim: false,
        reason:
          'You need to change your role to claim donations. Please update your profile to "Recipient" or "Both" to claim donations.',
        needsRoleChange: true,
      };
    }

    // Check if user has already claimed this donation
    const existingClaim = donation.claims?.find(
      (claim) =>
        claim.claimantId === userId &&
        ['PENDING', 'CONFIRMED', 'SCHEDULED'].includes(claim.status),
    );

    if (existingClaim) {
      return {
        canClaim: false,
        reason: 'You have already claimed this donation',
      };
    }

    // Check if donation has expired
    if (donation.expiryDate && new Date(donation.expiryDate) < new Date()) {
      return { canClaim: false, reason: 'Donation has expired' };
    }

    return { canClaim: true };
  }

  /**
   * Check if user can manage a claim
   */
  static canUserManageClaim(
    claim: Claim & { donation?: Donation },
    userId: string,
    userRole: 'claimant' | 'donor',
  ): { canManage: boolean; reason?: string } {
    if (!claim) {
      return { canManage: false, reason: 'Claim not found' };
    }

    if (userRole === 'claimant') {
      if (claim.claimantId !== userId) {
        return {
          canManage: false,
          reason: 'You can only manage your own claims',
        };
      }
    } else if (userRole === 'donor') {
      if (claim.donation?.donorId !== userId) {
        return {
          canManage: false,
          reason: 'You can only manage claims for your donations',
        };
      }
    }

    return { canManage: true };
  }

  /**
   * Format claim for public view
   */
  static formatClaimForPublic(claim: any) {
    return {
      id: claim.id,
      donationId: claim.donationId,
      claimantId: claim.claimantId,
      requestedQuantity: claim.requestedQuantity,
      confirmedQuantity: claim.confirmedQuantity,
      preferredPickupTime: claim.preferredPickupTime,
      scheduledPickupTime: claim.scheduledPickupTime,
      requirements: claim.requirements,
      notes: claim.notes,
      status: claim.status,
      createdAt: claim.createdAt,
      updatedAt: claim.updatedAt,
      confirmedAt: claim.confirmedAt,
      completedAt: claim.completedAt,
      cancelledAt: claim.cancelledAt,
      cancellationReason: claim.cancellationReason,
      donation: claim.donation
        ? {
            id: claim.donation.id,
            title: claim.donation.title,
            category: claim.donation.category,
            quantity: claim.donation.quantity,
            unit: claim.donation.unit,
            expiryDate: claim.donation.expiryDate,
            isFree: claim.donation.isFree,
            price: claim.donation.price,
            currency: claim.donation.currency,
            donor: claim.donation.donor
              ? {
                  id: claim.donation.donor.id,
                  profile: claim.donation.donor.profile,
                }
              : null,
            address: claim.donation.address,
          }
        : null,
      claimant: claim.claimant
        ? {
            id: claim.claimant.id,
            profile: claim.claimant.profile,
          }
        : null,
    };
  }

  /**
   * Calculate claim timeline
   */
  static calculateClaimTimeline(claim: Claim) {
    const timeline: Array<{
      event: string;
      timestamp: Date;
      description: string;
    }> = [];

    if (claim.createdAt) {
      timeline.push({
        event: 'Claim Created',
        timestamp: claim.createdAt,
        description: 'Claim was submitted',
      });
    }

    if (claim.confirmedAt) {
      timeline.push({
        event: 'Claim Confirmed',
        timestamp: claim.confirmedAt,
        description: 'Donor confirmed the claim',
      });
    }

    if (claim.scheduledPickupTime) {
      timeline.push({
        event: 'Pickup Scheduled',
        timestamp: new Date(claim.scheduledPickupTime),
        description: 'Pickup time was scheduled',
      });
    }

    if (claim.completedAt) {
      timeline.push({
        event: 'Claim Completed',
        timestamp: claim.completedAt,
        description: 'Claim was successfully completed',
      });
    }

    if ((claim as any).cancelledAt) {
      timeline.push({
        event: 'Claim Cancelled',
        timestamp: (claim as any).cancelledAt,
        description: `Claim was cancelled: ${(claim as any).cancellationReason || 'No reason provided'}`,
      });
    }

    return timeline.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
    );
  }
}
