import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { BUSINESS_VALIDATION_RULES } from '../../../shared/utils/validation-utils';
import {
  AdminDonationQueryDto,
  AdminClaimQueryDto,
  AdminRatingQueryDto,
  SoftDeleteUserDto,
  RecoverUserDto,
  BulkActionDto,
  AdminDonationDto,
  AdminClaimDto,
  AdminRatingDto,
  DeletedUserDto,
  AdminStatsOverviewDto,
} from '../dto/admin-management.dto';

@Injectable()
export class AdminManagementService {
  constructor(private prisma: PrismaService) { }

  // ===== USER MANAGEMENT WITH SOFT DELETE =====

  async softDeleteUser(
    userId: string,
    adminId: string,
    deleteDto: SoftDeleteUserDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Use business validation rules instead of multiple if-else
    const validations = [
      BUSINESS_VALIDATION_RULES.userNotDeleted(user.deletedAt),
      BUSINESS_VALIDATION_RULES.adminCannotDeleteSelf(userId, adminId),
      BUSINESS_VALIDATION_RULES.adminCannotDeleteAdmin(user.role),
    ];

    for (const validation of validations) {
      if (!validation.validate()) {
        throw new BadRequestException(validation.message);
      }
    }

    // Soft delete the user
    const deletedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        deletedBy: adminId,
        isActive: false,
      },
    });

    // Log the deletion
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'user',
        entityId: userId,
        action: 'USER_SOFT_DELETED',
        metadata: {
          deletedUserId: userId,
          reason: deleteDto.reason,
          userName: user.profile
            ? `${user.profile.firstName} ${user.profile.lastName}`
            : user.email,
        },
      },
    });

    // Send notification to user if requested (non-blocking)
    if (deleteDto.notifyUser) {
      try {
        await this.prisma.notification.create({
          data: {
            userId: userId,
            type: 'ACCOUNT_SUSPENDED',
            priority: 'HIGH',
            title: 'Account Suspended',
            message: `Your account has been suspended. Reason: ${deleteDto.reason}. Contact support for assistance.`,
            isRead: false,
            data: {
              source: 'admin_action',
              adminId,
              reason: deleteDto.reason,
            },
          },
        });
      } catch (err) {
        // Do not block the main action on notification failure
        console.warn('Notification create failed (soft delete):', err);
      }
    }

    return deletedUser;
  }

  async recoverUser(
    userId: string,
    adminId: string,
    recoverDto: RecoverUserDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.deletedAt) {
      throw new BadRequestException('User is not deleted');
    }

    // Check if user can be recovered (e.g., not deleted for more than 90 days)
    const daysSinceDeletion = Math.floor(
      (Date.now() - user.deletedAt.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (daysSinceDeletion > 90) {
      throw new BadRequestException('User cannot be recovered after 90 days');
    }

    // Recover the user
    const recoveredUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: null,
        deletedBy: null,
        isActive: true,
      },
    });

    // Log the recovery
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'user',
        entityId: userId,
        action: 'USER_RECOVERED',
        metadata: {
          recoveredUserId: userId,
          reason: recoverDto.recoveryReason,
          userName: user.profile
            ? `${user.profile.firstName} ${user.profile.lastName}`
            : user.email,
          daysSinceDeletion,
        },
      },
    });

    // Send notification to user if requested (non-blocking)
    if (recoverDto.notifyUser) {
      try {
        await this.prisma.notification.create({
          data: {
            userId: userId,
            type: 'ACCOUNT_RESTORED',
            priority: 'MEDIUM',
            title: 'Account Restored',
            message:
              'Your account has been restored and is now active. Welcome back!',
            isRead: false,
            data: {
              source: 'admin_action',
              adminId,
              reason: recoverDto.recoveryReason,
            },
          },
        });
      } catch (err) {
        console.warn('Notification create failed (recover):', err);
      }
    }

    return recoveredUser;
  }

  async getDeletedUsers(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ users: DeletedUserDto[]; total: number; totalPages: number }> {
    const offset = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { deletedAt: { not: null } },
        include: { profile: true },
        orderBy: { deletedAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.user.count({
        where: { deletedAt: { not: null } },
      }),
    ]);

    const deletedUsers: DeletedUserDto[] = await Promise.all(
      users.map(async (user) => {
        const [donationCount, claimCount] = await Promise.all([
          this.prisma.donation.count({ where: { donorId: user.id } }),
          this.prisma.claim.count({ where: { claimantId: user.id } }),
        ]);

        const daysSinceCreation = Math.floor(
          (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24),
        );
        const daysSinceDeletion = user.deletedAt
          ? Math.floor(
            (Date.now() - user.deletedAt.getTime()) / (1000 * 60 * 60 * 24),
          )
          : 0;

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          userType: user.userType,
          profile: user.profile
            ? {
              firstName: user.profile.firstName,
              lastName: user.profile.lastName,
              organizationName: user.profile.organizationName || undefined,
            }
            : undefined,
          deletedAt: user.deletedAt!,
          deletedBy: user.deletedBy!,
          originalCreatedAt: user.createdAt,
          daysSinceCreation,
          daysSinceDeletion,
          totalDonations: donationCount,
          totalClaims: claimCount,
          canRecover: daysSinceDeletion <= 90,
        };
      }),
    );

    return {
      users: deletedUsers,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ===== DONATION MANAGEMENT =====

  async getDonations(query: AdminDonationQueryDto): Promise<{
    donations: AdminDonationDto[];
    total: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      urgency,
      donorId,
      search,
      startDate,
      endDate,
    } = query;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (status) whereClause.status = status;
    if (category) whereClause.category = category;
    if (urgency) whereClause.urgency = urgency;
    if (donorId) whereClause.donorId = donorId;
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }
    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where: whereClause,
        include: {
          donor: {
            include: { profile: true },
          },
          address: true,
          claims: true,
          _count: { select: { claims: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.donation.count({ where: whereClause }),
    ]);

    const formattedDonations: AdminDonationDto[] = donations.map((donation) => {
      const claimedClaim = donation.claims.find(
        (claim) => claim.status !== 'CANCELLED',
      );

      return {
        id: donation.id,
        title: donation.title,
        description: donation.description || '',
        category: donation.category,
        urgency: donation.urgency,
        status: donation.status,
        quantity: donation.quantity,
        unit: donation.unit,
        expiryDate: donation.expiryDate || undefined,
        donor: {
          id: donation.donor.id,
          name: donation.donor.profile
            ? `${donation.donor.profile.firstName} ${donation.donor.profile.lastName}`
            : donation.donor.email,
          email: donation.donor.email,
          isVerified: donation.donor.isVerified,
        },
        address: {
          street: donation.address.street,
          city: donation.address.city,
          state: donation.address.state,
        },
        createdAt: donation.createdAt,
        claimsCount: donation._count.claims,
        viewsCount: donation.viewCount || 0,
        claimedAt: claimedClaim?.createdAt,
        claimedBy: claimedClaim
          ? {
            id: claimedClaim.claimantId,
            name: 'Claimant', // Would need to join with claimant data
            email: 'claimant@example.com',
          }
          : undefined,
      };
    });

    return {
      donations: formattedDonations,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteDonation(donationId: string, adminId: string, reason: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
      include: { donor: { include: { profile: true } }, claims: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Check if donation has active claims
    const activeClaims = donation.claims.filter(
      (claim) => !['CANCELLED', 'COMPLETED'].includes(claim.status),
    );

    if (activeClaims.length > 0) {
      throw new BadRequestException(
        'Cannot delete donation with active claims',
      );
    }

    // Delete the donation
    await this.prisma.donation.delete({
      where: { id: donationId },
    });

    // Log the deletion
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'donation',
        entityId: donationId,
        action: 'DONATION_DELETED',
        metadata: {
          donationId,
          donorId: donation.donorId,
          reason,
          donationTitle: donation.title,
        },
      },
    });

    // Notify donor
    await this.prisma.notification.create({
      data: {
        userId: donation.donorId,
        type: 'DONATION_REMOVED',
        priority: 'HIGH',
        title: 'Donation Removed',
        message: `Your donation "${donation.title}" has been removed by an administrator. Reason: ${reason}`,
        isRead: false,
        metadata: {
          source: 'admin_action',
          adminId,
          reason,
          donationId,
        },
      },
    });

    return { success: true, message: 'Donation deleted successfully' };
  }

  // ===== CLAIMS MANAGEMENT =====

  async getClaims(
    query: AdminClaimQueryDto,
  ): Promise<{ claims: AdminClaimDto[]; total: number; totalPages: number }> {
    const {
      page = 1,
      limit = 10,
      status,
      claimantId,
      donationId,
      startDate,
      endDate,
    } = query;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (status) whereClause.status = status;
    if (claimantId) whereClause.claimantId = claimantId;
    if (donationId) whereClause.donationId = donationId;
    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where: whereClause,
        include: {
          claimant: { include: { profile: true } },
          donation: {
            include: {
              donor: { include: { profile: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.claim.count({ where: whereClause }),
    ]);

    const formattedClaims: AdminClaimDto[] = claims.map((claim) => ({
      id: claim.id,
      status: claim.status,
      claimant: {
        id: claim.claimant.id,
        name: claim.claimant.profile
          ? `${claim.claimant.profile.firstName} ${claim.claimant.profile.lastName}`
          : claim.claimant.email,
        email: claim.claimant.email,
        isVerified: claim.claimant.isVerified,
      },
      donation: {
        id: claim.donation.id,
        title: claim.donation.title,
        category: claim.donation.category,
        quantity: claim.donation.quantity,
        unit: claim.donation.unit,
      },
      donor: {
        id: claim.donation.donor.id,
        name: claim.donation.donor.profile
          ? `${claim.donation.donor.profile.firstName} ${claim.donation.donor.profile.lastName}`
          : claim.donation.donor.email,
        email: claim.donation.donor.email,
      },
      createdAt: claim.createdAt,
      scheduledPickupTime: claim.scheduledPickupTime || undefined,
      completedAt: claim.completedAt || undefined,
      notes: claim.notes || undefined,
    }));

    return {
      claims: formattedClaims,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteClaim(claimId: string, adminId: string, reason: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        claimant: { include: { profile: true } },
        donation: { include: { donor: { include: { profile: true } } } },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    if (['COMPLETED'].includes(claim.status)) {
      throw new BadRequestException('Cannot delete completed claims');
    }

    // Delete the claim
    await this.prisma.claim.delete({
      where: { id: claimId },
    });

    // Update donation status if needed
    if (claim.donation.status === 'CLAIMED') {
      await this.prisma.donation.update({
        where: { id: claim.donationId },
        data: { status: 'ACTIVE' },
      });
    }

    // Log the deletion
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'claim',
        entityId: claimId,
        action: 'CLAIM_DELETED',
        metadata: {
          claimId,
          claimantId: claim.claimantId,
          donationId: claim.donationId,
          reason,
        },
      },
    });

    // Notify both parties
    await Promise.all([
      this.prisma.notification.create({
        data: {
          userId: claim.claimantId,
          type: 'CLAIM_CANCELLED',
          priority: 'HIGH',
          title: 'Claim Cancelled',
          message: `Your claim for "${claim.donation.title}" has been cancelled by an administrator. Reason: ${reason}`,
          isRead: false,
          metadata: { source: 'admin_action', adminId, reason, claimId },
        },
      }),
      this.prisma.notification.create({
        data: {
          userId: claim.donation.donorId,
          type: 'CLAIM_CANCELLED',
          priority: 'MEDIUM',
          title: 'Claim Cancelled',
          message: `A claim for your donation "${claim.donation.title}" has been cancelled by an administrator.`,
          isRead: false,
          metadata: { source: 'admin_action', adminId, reason, claimId },
        },
      }),
    ]);

    return { success: true, message: 'Claim deleted successfully' };
  }

  // ===== RATINGS MANAGEMENT =====

  async getRatings(
    query: AdminRatingQueryDto,
  ): Promise<{ ratings: AdminRatingDto[]; total: number; totalPages: number }> {
    const {
      page = 1,
      limit = 10,
      type,
      minScore,
      maxScore,
      flaggedOnly,
      fromUserId,
      toUserId,
    } = query;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (type) whereClause.type = type;
    if (minScore !== undefined && maxScore !== undefined) {
      whereClause.score = { gte: minScore, lte: maxScore };
    }
    if (flaggedOnly) whereClause.isFlagged = true;
    if (fromUserId) whereClause.fromUserId = fromUserId;
    if (toUserId) whereClause.toUserId = toUserId;

    const [ratings, total] = await Promise.all([
      this.prisma.rating.findMany({
        where: whereClause,
        include: {
          fromUser: {
            include: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatar: true,
                  averageRating: true,
                  totalRatings: true,
                }
              }
            }
          },
          toUser: {
            include: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatar: true,
                  averageRating: true,
                  totalRatings: true,
                }
              }
            }
          },
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
            }
          },
          claim: {
            select: {
              id: true,
              status: true,
            }
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.rating.count({ where: whereClause }),
    ]);

    const formattedRatings: AdminRatingDto[] = ratings.map((rating) => ({
      id: rating.id,
      type: rating.type,
      score: rating.score,
      comment: rating.review || undefined,
      fromUser: {
        id: rating.fromUser.id,
        name: rating.fromUser.profile
          ? `${rating.fromUser.profile.firstName} ${rating.fromUser.profile.lastName}`
          : rating.fromUser.email,
        email: rating.fromUser.email,
        avatar: rating.fromUser.profile?.avatar || undefined,
        averageRating: rating.fromUser.profile?.averageRating || undefined,
        totalRatings: rating.fromUser.profile?.totalRatings || undefined,
      },
      toUser: {
        id: rating.toUser.id,
        name: rating.toUser.profile
          ? `${rating.toUser.profile.firstName} ${rating.toUser.profile.lastName}`
          : rating.toUser.email,
        email: rating.toUser.email,
        avatar: rating.toUser.profile?.avatar || undefined,
        averageRating: rating.toUser.profile?.averageRating || undefined,
        totalRatings: rating.toUser.profile?.totalRatings || undefined,
      },
      createdAt: rating.createdAt,
      isFlagged: rating.isFlagged,
      flagReason: rating.flagReason || undefined,
      relatedDonationId: rating.donationId || undefined,
      relatedClaimId: rating.claimId || undefined,
      criteria: (rating.criteria as Record<string, number>) || undefined,
      donationDetails: rating.donation ? {
        id: rating.donation.id,
        title: rating.donation.title,
        category: rating.donation.category,
      } : undefined,
      claimDetails: rating.claim ? {
        id: rating.claim.id,
        status: rating.claim.status,
      } : undefined,
    }));

    return {
      ratings: formattedRatings,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async deleteRating(ratingId: string, adminId: string, reason: string) {
    const rating = await this.prisma.rating.findUnique({
      where: { id: ratingId },
      include: {
        fromUser: { include: { profile: true } },
        toUser: { include: { profile: true } },
      },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    // Delete the rating
    await this.prisma.rating.delete({
      where: { id: ratingId },
    });

    // Recalculate average rating for the rated user
    const avgRating = await this.prisma.rating.aggregate({
      where: { toUserId: rating.toUserId },
      _avg: { score: true },
      _count: { score: true },
    });

    await this.prisma.userProfile.update({
      where: { userId: rating.toUserId },
      data: {
        averageRating: avgRating._avg.score || 0,
        totalRatings: avgRating._count.score,
      },
    });

    // Log the deletion
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'rating',
        entityId: ratingId,
        action: 'RATING_DELETED',
        metadata: {
          ratingId,
          fromUserId: rating.fromUserId,
          toUserId: rating.toUserId,
          score: rating.score,
          reason,
        },
      },
    });

    return { success: true, message: 'Rating deleted successfully' };
  }

  async flagRating(ratingId: string, adminId: string, flagReason: string) {
    const rating = await this.prisma.rating.update({
      where: { id: ratingId },
      data: {
        isFlagged: true,
        flagReason,
        moderatedBy: adminId,
        moderatedAt: new Date(),
      },
    });

    // Log the flag action
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'rating',
        entityId: ratingId,
        action: 'RATING_FLAGGED',
        metadata: {
          ratingId,
          flagReason,
        },
      },
    });

    return rating;
  }

  async getRatingStatistics() {
    const [
      totalRatings,
      averageRating,
      flaggedRatings,
      distributionData,
      byTypeData,
      last7DaysCount,
      last30DaysCount,
    ] = await Promise.all([
      // Total ratings count
      this.prisma.rating.count(),

      // Average rating
      this.prisma.rating.aggregate({
        _avg: { score: true },
      }),

      // Flagged ratings count
      this.prisma.rating.count({ where: { isFlagged: true } }),

      // Rating distribution (1-5 stars)
      this.prisma.rating.groupBy({
        by: ['score'],
        _count: { score: true },
        orderBy: { score: 'asc' },
      }),

      // Ratings by type
      this.prisma.rating.groupBy({
        by: ['type'],
        _count: { type: true },
        _avg: { score: true },
      }),

      // Last 7 days count
      this.prisma.rating.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Last 30 days count
      this.prisma.rating.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

    // Calculate distribution with percentages
    const distribution = distributionData.map((item) => ({
      score: item.score,
      count: item._count.score,
      percentage: totalRatings > 0 ? (item._count.score / totalRatings) * 100 : 0,
    }));

    // Format by type data
    const byType = byTypeData.map((item) => ({
      type: item.type,
      count: item._count.type,
      averageScore: Number(item._avg.score?.toFixed(2)) || 0,
    }));

    // Get top rated donors (users who received high ratings as donors)
    const topRatedDonors = await this.prisma.user.findMany({
      where: {
        role: { in: ['DONOR', 'BOTH'] },
        profile: {
          totalRatings: { gt: 0 },
          averageRating: { gte: 4 },
        },
        isActive: true,
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
            averageRating: true,
            totalRatings: true,
          },
        },
      },
      orderBy: {
        profile: {
          averageRating: 'desc',
        },
      },
      take: 10,
    });

    // Get top rated recipients
    const topRatedRecipients = await this.prisma.user.findMany({
      where: {
        role: { in: ['RECIPIENT', 'BOTH'] },
        profile: {
          totalRatings: { gt: 0 },
          averageRating: { gte: 4 },
        },
        isActive: true,
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
            averageRating: true,
            totalRatings: true,
          },
        },
      },
      orderBy: {
        profile: {
          averageRating: 'desc',
        },
      },
      take: 10,
    });

    // Format top rated users
    const formatTopRatedUsers = (users: any[]) =>
      users.map((user) => ({
        id: user.id,
        name: user.profile
          ? `${user.profile.firstName} ${user.profile.lastName}`
          : user.email,
        email: user.email,
        avatar: user.profile?.avatar || undefined,
        averageRating: user.profile?.averageRating || 0,
        totalRatings: user.profile?.totalRatings || 0,
        role: user.role,
        userType: user.userType,
      }));

    // Calculate trend
    const changePercent =
      last30DaysCount > 0
        ? ((last7DaysCount - last30DaysCount / 4) / (last30DaysCount / 4)) * 100
        : 0;

    return {
      totalRatings,
      averageRating: Number(averageRating._avg.score?.toFixed(2)) || 0,
      flaggedRatings,
      flaggedPercentage: totalRatings > 0 ? (flaggedRatings / totalRatings) * 100 : 0,
      distribution,
      byType,
      topRatedDonors: formatTopRatedUsers(topRatedDonors),
      topRatedRecipients: formatTopRatedUsers(topRatedRecipients),
      recentTrend: {
        last7Days: last7DaysCount,
        last30Days: last30DaysCount,
        changePercent: Number(changePercent.toFixed(1)),
      },
    };
  }

  // ===== BULK ACTIONS =====

  async performBulkAction(bulkAction: BulkActionDto, adminId: string) {
    const { ids, action, reason } = bulkAction;
    const results: Array<{
      id: string;
      success: boolean;
      result?: any;
      error?: string;
    }> = [];

    for (const id of ids) {
      try {
        let result;
        switch (action) {
          case 'delete':
            if (reason) {
              result = await this.softDeleteUser(id, adminId, {
                reason,
                notifyUser: true,
              });
            }
            break;
          case 'recover':
            result = await this.recoverUser(id, adminId, {
              recoveryReason: reason,
              notifyUser: true,
            });
            break;
          case 'activate':
            result = await this.prisma.user.update({
              where: { id },
              data: { isActive: true },
            });
            break;
          case 'deactivate':
            result = await this.prisma.user.update({
              where: { id },
              data: { isActive: false },
            });
            break;
          case 'verify':
            result = await this.prisma.user.update({
              where: { id },
              data: { isVerified: true, verificationStatus: 'VERIFIED' },
            });
            break;
          case 'unverify':
            result = await this.prisma.user.update({
              where: { id },
              data: { isVerified: false, verificationStatus: 'PENDING' },
            });
            break;
        }
        results.push({ id, success: true, result });
      } catch (error: unknown) {
        results.push({
          id,
          success: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    // Log bulk action
    await this.prisma.activityLog.create({
      data: {
        user: {
          connect: { id: adminId },
        },
        entity: 'bulk_action',
        entityId: action,
        action: 'BULK_ACTION',
        metadata: {
          action,
          targetIds: ids,
          reason,
          results: results.map((r) => ({ id: r.id, success: r.success })),
        },
      },
    });

    return {
      action,
      totalProcessed: ids.length,
      successful: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    };
  }

  // ===== STATS OVERVIEW =====

  async getStatsOverview(): Promise<AdminStatsOverviewDto> {
    const [
      totalUsers,
      activeUsers,
      deletedUsers,
      totalDonations,
      activeDonations,
      completedDonations,
      totalClaims,
      pendingClaims,
      completedClaims,
      ratingsStats,
      flaggedRatings,
      pendingReports,
      pendingVerifications,
    ] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: { not: null } } }),
      this.prisma.donation.count(),
      this.prisma.donation.count({ where: { status: 'ACTIVE' } }),
      this.prisma.donation.count({ where: { status: 'COMPLETED' } }),
      this.prisma.claim.count(),
      this.prisma.claim.count({ where: { status: 'PENDING' } }),
      this.prisma.claim.count({ where: { status: 'COMPLETED' } }),
      this.prisma.rating.aggregate({
        _avg: { score: true },
        _count: { score: true },
      }),
      this.prisma.rating.count({ where: { isFlagged: true } }),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.verificationDocument.count({ where: { status: 'PENDING' } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      deletedUsers,
      totalDonations,
      activeDonations,
      completedDonations,
      totalClaims,
      pendingClaims,
      completedClaims,
      totalRatings: ratingsStats._count.score,
      flaggedRatings,
      averageRating: Number(ratingsStats._avg.score?.toFixed(1)) || 0,
      pendingReports,
      pendingVerifications,
    };
  }
}
