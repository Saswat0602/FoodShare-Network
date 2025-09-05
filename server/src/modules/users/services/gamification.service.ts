import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { AchievementType, BadgeType } from '@prisma/client';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get user achievements
   */
  async getUserAchievements(userId: string) {
    return this.prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' },
    });
  }

  /**
   * Unlock a new achievement for user
   */
  async unlockAchievement(
    userId: string,
    achievementData: {
      type: AchievementType;
      title: string;
      description: string;
      icon?: string;
      points: number;
      metadata?: any;
    },
  ) {
    return this.prisma.achievement.create({
      data: {
        userId,
        ...achievementData,
      },
    });
  }

  /**
   * Create a new achievement for user (alias for unlockAchievement)
   */
  async createAchievement(
    userId: string,
    achievementData: {
      type: AchievementType;
      title: string;
      description: string;
      icon?: string;
      points: number;
      metadata?: any;
    },
  ) {
    return this.unlockAchievement(userId, achievementData);
  }

  /**
   * Get user badges
   */
  async getUserBadges(userId: string) {
    return this.prisma.badge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });
  }

  /**
   * Award a new badge to user
   */
  async awardBadge(
    userId: string,
    badgeData: {
      type: BadgeType;
      title: string;
      description: string;
      icon: string;
      color: string;
      metadata?: any;
    },
  ) {
    return this.prisma.badge.create({
      data: {
        userId,
        ...badgeData,
      },
    });
  }

  /**
   * Get user streaks
   */
  async getUserStreaks(userId: string) {
    return this.prisma.streak.findMany({
      where: { userId },
    });
  }

  /**
   * Update user streak based on activity
   */
  async updateStreak(userId: string, type: string, activityDate: Date) {
    const existingStreak = await this.prisma.streak.findUnique({
      where: { userId_type: { userId, type } },
    });

    if (existingStreak) {
      const daysSinceLastActivity = Math.floor(
        (activityDate.getTime() - existingStreak.lastActivityDate!.getTime()) /
          (1000 * 60 * 60 * 24),
      );

      if (daysSinceLastActivity === 1) {
        // Continue streak
        const newCurrentStreak = existingStreak.currentStreak + 1;
        const newLongestStreak = Math.max(
          existingStreak.longestStreak,
          newCurrentStreak,
        );

        return this.prisma.streak.update({
          where: { userId_type: { userId, type } },
          data: {
            currentStreak: newCurrentStreak,
            longestStreak: newLongestStreak,
            lastActivityDate: activityDate,
          },
        });
      } else if (daysSinceLastActivity > 1) {
        // Reset streak
        return this.prisma.streak.update({
          where: { userId_type: { userId, type } },
          data: {
            currentStreak: 1,
            lastActivityDate: activityDate,
          },
        });
      }
      // Same day activity, no change
      return existingStreak;
    } else {
      // Create new streak
      return this.prisma.streak.create({
        data: {
          userId,
          type,
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: activityDate,
        },
      });
    }
  }
}
