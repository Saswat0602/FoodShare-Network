import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { AchievementType, BadgeType } from '@prisma/client';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  async getUserAchievements(userId: string) {
    return this.prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' }
    });
  }

  async getUserBadges(userId: string) {
    return this.prisma.badge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' }
    });
  }

  async getUserStreaks(userId: string) {
    return this.prisma.streak.findMany({
      where: { userId }
    });
  }

  async getLeaderboard() {
    const users = await this.prisma.user.findMany({
      include: {
        achievements: true,
        badges: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 1
        }
      }
    });

    return users.map(user => ({
      id: user.id,
      email: user.email,
      achievementsCount: user.achievements.length,
      badgesCount: user.badges.length,
      totalPoints: user.achievements.reduce((sum, achievement) => sum + achievement.points, 0),
      recentImpact: user.impactStats[0] || null
    })).sort((a, b) => b.totalPoints - a.totalPoints);
  }

  async unlockAchievement(userId: string, achievementData: {
    type: string;
    title: string;
    description: string;
    points?: number;
  }) {
    return this.prisma.achievement.create({
      data: {
        userId,
        type: achievementData.type as AchievementType,
        title: achievementData.title,
        description: achievementData.description,
        points: achievementData.points || 0
      }
    });
  }

  async awardBadge(userId: string, badgeData: {
    type: string;
    title: string;
    description: string;
    icon: string;
    color: string;
  }) {
    return this.prisma.badge.create({
      data: {
        userId,
        type: badgeData.type as BadgeType,
        title: badgeData.title,
        description: badgeData.description,
        icon: badgeData.icon,
        color: badgeData.color
      }
    });
  }
} 