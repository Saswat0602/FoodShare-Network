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
      where: { followerId_followingId: { followerId, followingId } },
    });

    if (existingFollow) {
      throw new BadRequestException('Already following this user');
    }

    return this.prisma.userFollow.create({
      data: {
        followerId,
        followingId,
      },
      include: {
        follower: {
          include: { profile: true },
        },
        following: {
          include: { profile: true },
        },
      },
    });
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(followerId: string, followingId: string) {
    return this.prisma.userFollow.delete({
      where: { followerId_followingId: { followerId, followingId } },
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
          include: { profile: true },
        },
      },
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
          include: { profile: true },
        },
      },
    });
  }

  /**
   * Get social feed for a user
   */
  async getSocialFeed(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    // Get activities from followed users
    const following = await this.prisma.userFollow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followingIds = following.map((f) => f.followingId);
    followingIds.push(userId); // Include user's own activities

    const activities = await this.prisma.activityLog.findMany({
      where: {
        userId: { in: followingIds },
      },
      include: {
        user: {
          include: { profile: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    return {
      activities,
      page,
      limit,
      total: await this.prisma.activityLog.count({
        where: { userId: { in: followingIds } },
      }),
    };
  }

  /**
   * Get social recommendations
   */
  async getSocialRecommendations(userId: string) {
    // Get users with similar interests based on donation categories
    const userDonations = await this.prisma.donation.findMany({
      where: { donorId: userId },
      select: { category: true },
    });

    const userCategories = userDonations.map((d) => d.category);

    const recommendations = await this.prisma.user.findMany({
      where: {
        id: { not: userId },
        donations: {
          some: {
            category: { in: userCategories },
          },
        },
      },
      include: {
        profile: true,
        donations: {
          where: { category: { in: userCategories } },
          take: 5,
        },
      },
      take: 10,
    });

    return recommendations;
  }

  /**
   * Get social notifications
   */
  async getSocialNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        type: 'SOCIAL_INTERACTION',
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  /**
   * Update social settings
   */
  async updateSocialSettings(userId: string, settings: any) {
    return this.prisma.userPreferences.upsert({
      where: { userId },
      update: {
        socialNotifications: settings.socialNotifications ?? true,
        profileVisibility: settings.profileVisibility ?? 'public',
        allowMessages: settings.allowMessages ?? true,
      },
      create: {
        userId,
        socialNotifications: settings.socialNotifications ?? true,
        profileVisibility: settings.profileVisibility ?? 'public',
        allowMessages: settings.allowMessages ?? true,
      },
    });
  }

  /**
   * Get social stats
   */
  async getSocialStats(userId: string) {
    const [followers, following, totalActivity] = await Promise.all([
      this.prisma.userFollow.count({ where: { followingId: userId } }),
      this.prisma.userFollow.count({ where: { followerId: userId } }),
      this.prisma.activityLog.count({ where: { userId } }),
    ]);

    return {
      followers,
      following,
      totalActivity,
      socialScore: followers + following + totalActivity,
    };
  }

  /**
   * Get social leaderboard
   */
  async getSocialLeaderboard(_userId: string) {
    const topUsers = await this.prisma.user.findMany({
      include: {
        profile: true,
        followers: true,
        donations: true,
        claims: true,
      },
      orderBy: [
        { followers: { _count: 'desc' } },
        { donations: { _count: 'desc' } },
      ],
      take: 20,
    });

    return topUsers.map((user) => ({
      ...user,
      socialScore:
        user.followers.length + user.donations.length + user.claims.length,
    }));
  }

  /**
   * Get social challenges
   */
  async getSocialChallenges(_userId: string) {
    // Mock social challenges - in a real app, this would come from a challenges table
    return [
      {
        id: '1',
        title: 'Share Your First Donation',
        description: 'Share your first donation on social media',
        reward: 100,
        completed: false,
      },
      {
        id: '2',
        title: 'Follow 10 Users',
        description: 'Follow 10 other users to expand your network',
        reward: 50,
        completed: false,
      },
    ];
  }

  /**
   * Get social groups
   */
  async getSocialGroups(_userId: string) {
    // Mock social groups - in a real app, this would come from a groups table
    return [
      {
        id: '1',
        name: 'Local Food Heroes',
        description: 'Connect with local food donors and recipients',
        memberCount: 150,
        isMember: true,
      },
    ];
  }

  /**
   * Get social events
   */
  async getSocialEvents(_userId: string) {
    // Mock social events - in a real app, this would come from an events table
    return [
      {
        id: '1',
        title: 'Community Food Drive',
        description: 'Join us for a community food drive event',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        location: 'Central Park',
        attendees: 25,
      },
    ];
  }

  /**
   * Share activity
   */
  async shareActivity(userId: string, activityData: any) {
    const activity = await this.prisma.activityLog.create({
      data: {
        userId,
        entity: activityData.type || 'activity',
        entityId: activityData.entityId || null,
        action: 'shared',
        description: activityData.description || activityData.title,
        metadata: {
          title: activityData.title,
          type: activityData.type,
          ...activityData.metadata,
        },
      },
    });

    return activity;
  }

  /**
   * Get mutual followers
   */
  async getMutualFollowers(userId: string, targetUserId: string) {
    const [userFollowers, targetFollowers] = await Promise.all([
      this.prisma.userFollow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      }),
      this.prisma.userFollow.findMany({
        where: { followerId: targetUserId },
        select: { followingId: true },
      }),
    ]);

    const userFollowingIds = userFollowers.map((f) => f.followingId);
    const targetFollowingIds = targetFollowers.map((f) => f.followingId);

    const mutualIds = userFollowingIds.filter((id) =>
      targetFollowingIds.includes(id),
    );

    if (mutualIds.length === 0) return [];

    return this.prisma.user.findMany({
      where: { id: { in: mutualIds } },
      include: { profile: true },
    });
  }
}
