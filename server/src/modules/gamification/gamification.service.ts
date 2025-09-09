import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { AchievementType, BadgeType } from '@prisma/client';
import { UnlockAchievementDto } from './dto/unlock-achievement.dto';
import { AwardBadgeDto } from './dto/award-badge.dto';
import { UpdateStreakDto } from './dto/update-streak.dto';
import { UpdatePointsDto, PointsAction } from './dto/points.dto';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  async getUserAchievements(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        achievements: {
          orderBy: { unlockedAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.achievements;
  }

  async unlockAchievement(
    userId: string,
    achievementData: UnlockAchievementDto,
  ) {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if achievement already exists for this user
    const existingAchievement = await this.prisma.achievement.findFirst({
      where: {
        userId,
        type: achievementData.type,
        title: achievementData.title,
      },
    });

    if (existingAchievement) {
      throw new BadRequestException('Achievement already unlocked');
    }

    // Create achievement
    const achievement = await this.prisma.achievement.create({
      data: {
        userId,
        type: achievementData.type,
        title: achievementData.title,
        description: achievementData.description,
        icon: achievementData.icon,
        points: achievementData.points || 0,
        metadata: achievementData.metadata,
      },
    });

    // Add points to user if specified
    if (achievementData.points && achievementData.points > 0) {
      await this.addPoints(
        userId,
        achievementData.points,
        'Achievement unlocked: ' + achievementData.title,
      );
    }

    return achievement;
  }

  async getAchievementStats(userId: string) {
    const achievements = await this.prisma.achievement.findMany({
      where: { userId },
    });

    const totalPoints = achievements.reduce(
      (sum, achievement) => sum + achievement.points,
      0,
    );
    const achievementCount = achievements.length;

    const typeStats = achievements.reduce(
      (stats, achievement) => {
        stats[achievement.type] = (stats[achievement.type] || 0) + 1;
        return stats;
      },
      {} as Record<string, number>,
    );

    return {
      totalPoints,
      achievementCount,
      typeStats,
      recentAchievements: achievements.slice(0, 5),
    };
  }

  // ============================================
  // BADGES
  // ============================================

  async getUserBadges(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        badges: {
          orderBy: { earnedAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.badges;
  }

  async awardBadge(userId: string, badgeData: AwardBadgeDto) {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if badge already exists for this user
    const existingBadge = await this.prisma.badge.findFirst({
      where: {
        userId,
        type: badgeData.type,
        title: badgeData.title,
      },
    });

    if (existingBadge) {
      throw new BadRequestException('Badge already awarded');
    }

    // Create badge
    const badge = await this.prisma.badge.create({
      data: {
        userId,
        type: badgeData.type,
        title: badgeData.title,
        description: badgeData.description,
        icon: badgeData.icon,
        color: badgeData.color,
        metadata: badgeData.metadata,
      },
    });

    return badge;
  }

  async getBadgeStats(userId: string) {
    const badges = await this.prisma.badge.findMany({
      where: { userId },
    });

    const badgeCount = badges.length;
    const typeStats = badges.reduce(
      (stats, badge) => {
        stats[badge.type] = (stats[badge.type] || 0) + 1;
        return stats;
      },
      {} as Record<string, number>,
    );

    return {
      badgeCount,
      typeStats,
      recentBadges: badges.slice(0, 5),
    };
  }

  // ============================================
  // STREAKS
  // ============================================

  async getUserStreaks(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        streaks: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.streaks;
  }

  async updateStreak(userId: string, streakData: UpdateStreakDto) {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Find existing streak or create new one
    let streak = await this.prisma.streak.findUnique({
      where: {
        userId_type: {
          userId,
          type: streakData.type,
        },
      },
    });

    if (streak) {
      // Update existing streak
      streak = await this.prisma.streak.update({
        where: { id: streak.id },
        data: {
          currentStreak: streakData.currentStreak ?? streak.currentStreak,
          longestStreak: Math.max(
            streakData.longestStreak ?? streak.longestStreak,
            streak.currentStreak,
          ),
          lastActivityDate: streakData.lastActivityDate
            ? new Date(streakData.lastActivityDate)
            : streak.lastActivityDate,
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new streak
      streak = await this.prisma.streak.create({
        data: {
          userId,
          type: streakData.type,
          currentStreak: streakData.currentStreak ?? 1,
          longestStreak: streakData.longestStreak ?? 1,
          lastActivityDate: streakData.lastActivityDate
            ? new Date(streakData.lastActivityDate)
            : new Date(),
        },
      });
    }

    return streak;
  }

  async incrementStreak(userId: string, type: string) {
    const streak = await this.prisma.streak.findUnique({
      where: {
        userId_type: {
          userId,
          type,
        },
      },
    });

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (streak) {
      // Check if last activity was yesterday (to continue streak) or today (already counted)
      const lastActivity = streak.lastActivityDate;
      if (lastActivity) {
        const lastActivityDate = new Date(lastActivity);
        const isYesterday =
          lastActivityDate.toDateString() === yesterday.toDateString();
        const isToday =
          lastActivityDate.toDateString() === today.toDateString();

        if (isToday) {
          // Already counted today
          return streak;
        } else if (isYesterday) {
          // Continue streak
          const newCurrentStreak = streak.currentStreak + 1;
          return this.prisma.streak.update({
            where: { id: streak.id },
            data: {
              currentStreak: newCurrentStreak,
              longestStreak: Math.max(streak.longestStreak, newCurrentStreak),
              lastActivityDate: today,
              updatedAt: today,
            },
          });
        } else {
          // Break in streak, start over
          return this.prisma.streak.update({
            where: { id: streak.id },
            data: {
              currentStreak: 1,
              lastActivityDate: today,
              updatedAt: today,
            },
          });
        }
      }
    } else {
      // Create new streak
      return this.prisma.streak.create({
        data: {
          userId,
          type,
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: today,
        },
      });
    }
  }

  // ============================================
  // POINTS SYSTEM
  // ============================================

  async getUserPoints(userId: string) {
    const achievements = await this.prisma.achievement.findMany({
      where: { userId },
    });

    const totalPoints = achievements.reduce(
      (sum, achievement) => sum + achievement.points,
      0,
    );

    return {
      totalPoints,
      achievementCount: achievements.length,
      pointsBreakdown: achievements.map((a) => ({
        id: a.id,
        title: a.title,
        points: a.points,
        unlockedAt: a.unlockedAt,
      })),
    };
  }

  async addPoints(userId: string, points: number, reason?: string) {
    // For now, we'll add points by creating a special achievement
    // In a more sophisticated system, you might have a separate points table
    return this.prisma.achievement.create({
      data: {
        userId,
        type: 'SPECIAL_RECOGNITION',
        title: 'Points Awarded',
        description: reason || 'Points added to your account',
        points,
        metadata: { reason, source: 'points_system' },
      },
    });
  }

  async updatePoints(userId: string, pointsData: UpdatePointsDto) {
    switch (pointsData.action) {
      case PointsAction.ADD:
        return this.addPoints(userId, pointsData.points, pointsData.reason);
      case PointsAction.SUBTRACT:
        // For subtraction, we could create a negative points achievement
        return this.addPoints(userId, -pointsData.points, pointsData.reason);
      case PointsAction.SET:
        // For setting points, we'd need to clear existing points and set new total
        // This is more complex and would require a separate points table
        throw new BadRequestException('SET action not implemented yet');
      default:
        throw new BadRequestException('Invalid points action');
    }
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  async getLeaderboard(limit: number = 10) {
    const users = await this.prisma.user.findMany({
      include: {
        achievements: true,
        badges: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 1,
        },
        profile: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
      where: {
        isActive: true,
        isSuspended: false,
      },
    });

    const leaderboard = users.map((user) => {
      const totalPoints = user.achievements.reduce(
        (sum, achievement) => sum + achievement.points,
        0,
      );
      const achievementCount = user.achievements.length;
      const badgeCount = user.badges.length;
      const recentImpact = user.impactStats[0];

      return {
        id: user.id,
        email: user.email,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        avatar: user.profile?.avatar,
        totalPoints,
        achievementCount,
        badgeCount,
        recentImpact,
        rank: 0, // Will be set after sorting
      };
    });

    // Sort by total points and add rank
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);
    leaderboard.forEach((user, index) => {
      user.rank = index + 1;
    });

    return leaderboard.slice(0, limit);
  }

  // ============================================
  // CHALLENGES (Basic Implementation)
  // ============================================

  async getAvailableChallenges(userId: string) {
    // This would typically come from a challenges table
    // For now, return some basic challenges based on user activity
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        donations: true,
        claims: true,
        achievements: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const donationCount = user.donations.length;
    const claimCount = user.claims.length;
    const achievementCount = user.achievements.length;

    const challenges: any[] = [];

    // First donation challenge
    if (donationCount === 0) {
      challenges.push({
        id: 'first-donation',
        title: 'First Donation',
        description: 'Make your first donation',
        type: 'donation',
        target: 1,
        current: 0,
        reward: { type: 'achievement', points: 50 },
        isCompleted: false,
      });
    }

    // Donation milestone challenges
    if (donationCount < 5) {
      challenges.push({
        id: 'donation-milestone-5',
        title: 'Donation Milestone',
        description: 'Make 5 donations',
        type: 'donation',
        target: 5,
        current: donationCount,
        reward: { type: 'badge', points: 100 },
        isCompleted: donationCount >= 5,
      });
    }

    // Claim milestone challenges
    if (claimCount < 3) {
      challenges.push({
        id: 'claim-milestone-3',
        title: 'Claim Champion',
        description: 'Claim 3 donations',
        type: 'claim',
        target: 3,
        current: claimCount,
        reward: { type: 'achievement', points: 75 },
        isCompleted: claimCount >= 3,
      });
    }

    return challenges;
  }

  // ============================================
  // REWARDS
  // ============================================

  async getRewards(userId: string) {
    const achievements = await this.prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' },
      take: 10,
    });

    const badges = await this.prisma.badge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
      take: 10,
    });

    const totalPoints = achievements.reduce(
      (sum, achievement) => sum + achievement.points,
      0,
    );

    return {
      totalPoints,
      recentAchievements: achievements,
      recentBadges: badges,
      totalRewards: achievements.length + badges.length,
    };
  }
}
