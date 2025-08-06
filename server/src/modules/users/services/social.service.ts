import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class SocialService {
  constructor(private prisma: PrismaService) {}

  /**
   * Follow a user
   */
  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestException('Cannot follow yourself');
    }

    const existingFollow = await this.prisma.userFollow.findUnique({
      where: { followerId_followingId: { followerId, followingId } }
    });

    if (existingFollow) {
      throw new BadRequestException('Already following this user');
    }

    return this.prisma.userFollow.create({
      data: {
        followerId,
        followingId
      },
      include: {
        follower: {
          include: { profile: true }
        },
        following: {
          include: { profile: true }
        }
      }
    });
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(followerId: string, followingId: string) {
    return this.prisma.userFollow.delete({
      where: { followerId_followingId: { followerId, followingId } }
    });
  }

  /**
   * Get user's followers
   */
  async getFollowers(userId: string) {
    return this.prisma.userFollow.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          include: { profile: true }
        }
      }
    });
  }

  /**
   * Get users that the user is following
   */
  async getFollowing(userId: string) {
    return this.prisma.userFollow.findMany({
      where: { followerId: userId },
      include: {
        following: {
          include: { profile: true }
        }
      }
    });
  }
} 