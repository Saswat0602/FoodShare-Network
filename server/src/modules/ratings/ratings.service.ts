import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { RatingType } from '@prisma/client';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async createRating(userId: string, createRatingDto: CreateRatingDto) {
    const { toUserId, donationId, claimId, type, score, review, criteria } =
      createRatingDto;

    // Use transaction for atomic operation
    const rating = await this.prisma.$transaction(async (tx) => {
      // Check if user has already rated this entity
      const existingRating = await tx.rating.findFirst({
        where: {
          fromUserId: userId,
          toUserId,
          donationId,
          claimId,
          type,
        },
        select: { id: true },
      });

      if (existingRating) {
        throw new BadRequestException('You have already rated this entity');
      }

      // Validate that the user can rate the target user
      if (userId === toUserId) {
        throw new BadRequestException('You cannot rate yourself');
      }

      // Create rating with optimized includes
      const newRating = await tx.rating.create({
        data: {
          fromUserId: userId,
          toUserId,
          donationId,
          claimId,
          type,
          score,
          review,
          criteria,
        },
        include: {
          fromUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          toUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          donation: donationId
            ? {
                select: {
                  id: true,
                  title: true,
                  category: true,
                },
              }
            : undefined,
          claim: claimId
            ? {
                select: {
                  id: true,
                  status: true,
                },
              }
            : undefined,
        },
      });

      // Update user's average rating and total ratings count
      await this.updateUserRatingStats(tx, toUserId);

      return newRating;
    });

    return rating;
  }

  async getUserRatings(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      type?: RatingType;
      received?: boolean; // true for received ratings, false for given ratings
    } = {},
  ) {
    const { page = 1, limit = 20, type, received = true } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = received
      ? { toUserId: userId }
      : { fromUserId: userId };

    if (type) {
      whereClause.type = type;
    }

    // Use optimized query with selective includes
    const [ratings, total] = await Promise.all([
      this.prisma.rating.findMany({
        where: whereClause,
        include: {
          fromUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          toUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
            },
          },
          claim: {
            select: {
              id: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.rating.count({ where: whereClause }),
    ]);

    return {
      ratings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getRatingById(ratingId: string) {
    const rating = await this.prisma.rating.findUnique({
      where: { id: ratingId },
      include: {
        fromUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
                avatar: true,
              },
            },
          },
        },
        toUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
                avatar: true,
              },
            },
          },
        },
        donation: {
          select: {
            id: true,
            title: true,
            category: true,
            description: true,
          },
        },
        claim: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    return rating;
  }

  async updateRating(
    ratingId: string,
    userId: string,
    updateRatingDto: UpdateRatingDto,
  ) {
    const rating = await this.prisma.rating.findUnique({
      where: { id: ratingId },
      select: {
        id: true,
        fromUserId: true,
        score: true,
      },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.fromUserId !== userId) {
      throw new BadRequestException('You can only update your own ratings');
    }

    // Use transaction for atomic operation
    const updatedRating = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.rating.update({
        where: { id: ratingId },
        data: updateRatingDto,
        include: {
          fromUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          toUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
            },
          },
          claim: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      });

      // Update user's average rating and total ratings count
      await this.updateUserRatingStats(tx, updated.toUserId);

      return updated;
    });

    return updatedRating;
  }

  async deleteRating(ratingId: string, userId: string) {
    const rating = await this.prisma.rating.findUnique({
      where: { id: ratingId },
      select: {
        id: true,
        fromUserId: true,
        toUserId: true,
      },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.fromUserId !== userId) {
      throw new BadRequestException('You can only delete your own ratings');
    }

    // Use transaction for atomic operation
    await this.prisma.$transaction(async (tx) => {
      await tx.rating.delete({
        where: { id: ratingId },
      });

      // Update user's average rating and total ratings count
      await this.updateUserRatingStats(tx, rating.toUserId);
    });

    return { message: 'Rating deleted successfully' };
  }

  async getUserRatingStats(userId: string) {
    const stats = await this.prisma.rating.groupBy({
      by: ['type'],
      where: { toUserId: userId },
      _count: { type: true },
      _avg: { score: true },
    });

    const totalRatings = await this.prisma.rating.count({
      where: { toUserId: userId },
    });

    const averageRating = await this.prisma.rating.aggregate({
      where: { toUserId: userId },
      _avg: { score: true },
    });

    const ratingDistribution = await this.prisma.rating.groupBy({
      by: ['score'],
      where: { toUserId: userId },
      _count: { score: true },
    });

    return {
      totalRatings,
      averageRating: averageRating._avg.score || 0,
      byType: stats.reduce(
        (acc, stat) => {
          acc[stat.type] = {
            count: stat._count.type,
            average: stat._avg.score || 0,
          };
          return acc;
        },
        {} as Record<string, { count: number; average: number }>,
      ),
      distribution: ratingDistribution.reduce(
        (acc, stat) => {
          acc[stat.score] = stat._count.score;
          return acc;
        },
        {} as Record<number, number>,
      ),
    };
  }

  async getDonationRatings(
    donationId: string,
    filters: {
      page?: number;
      limit?: number;
    } = {},
  ) {
    const { page = 1, limit = 20 } = filters;
    const offset = (page - 1) * limit;

    const [ratings, total] = await Promise.all([
      this.prisma.rating.findMany({
        where: { donationId },
        include: {
          fromUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          toUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.rating.count({ where: { donationId } }),
    ]);

    return {
      ratings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async updateUserRatingStats(tx: any, userId: string) {
    const stats = await tx.rating.aggregate({
      where: { toUserId: userId },
      _avg: { score: true },
      _count: { score: true },
    });

    await tx.userProfile.update({
      where: { userId },
      data: {
        averageRating: stats._avg.score || 0,
        totalRatings: stats._count.score,
      },
    });
  }

  async flagRating(ratingId: string, userId: string, _reason: string) {
    const rating = await this.prisma.rating.findUnique({
      where: { id: ratingId },
      select: { id: true, isFlagged: true },
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.isFlagged) {
      throw new BadRequestException('Rating is already flagged');
    }

    return this.prisma.rating.update({
      where: { id: ratingId },
      data: {
        isFlagged: true,
        moderatedBy: userId,
        moderatedAt: new Date(),
      },
    });
  }

  async getTopRatedUsers(limit: number = 10) {
    return this.prisma.user.findMany({
      where: {
        profile: {
          totalRatings: { gt: 0 },
        },
        isActive: true,
      },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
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
      take: limit,
    });
  }
}
