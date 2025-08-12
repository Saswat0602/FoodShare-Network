import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AchievementType, BadgeType } from '@prisma/client';
import { AnalyticsService } from './services/analytics.service';
import { GamificationService } from './services/gamification.service';
import { SocialService } from './services/social.service';
import { PreferencesService } from './services/preferences.service';
import { ImpactService } from './services/impact.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private analyticsService: AnalyticsService,
    private gamificationService: GamificationService,
    private socialService: SocialService,
    private preferencesService: PreferencesService,
    private impactService: ImpactService,
  ) {}

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true,
        achievements: {
          orderBy: { unlockedAt: 'desc' },
          take: 10
        },
        badges: {
          orderBy: { earnedAt: 'desc' },
          take: 10
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 30
        },
        followers: {
          include: {
            follower: {
              include: {
                profile: true
              }
            }
          }
        },
        following: {
          include: {
            following: {
              include: {
                profile: true
              }
            }
          }
        }
      }
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true
      }
    });
  }

  async create(createUserData: any) {
    return this.prisma.user.create({
      data: createUserData,
      include: {
        profile: true,
        addresses: true
      }
    });
  }

  async update(id: string, updateUserData: any) {
    return this.prisma.user.update({
      where: { id },
      data: updateUserData,
      include: {
        profile: true,
        addresses: true
      }
    });
  }

  async addAddress(userId: string, addressData: CreateAddressDto) {
    return this.prisma.address.create({
      data: {
        ...addressData,
        userId
      }
    });
  }

  async updateAddress(userId: string, addressId: string, addressData: Partial<CreateAddressDto>) {
    const address = await this.prisma.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== userId) {
      throw new NotFoundException('Address not found');
    }
    return this.prisma.address.update({
      where: { id: addressId },
      data: addressData
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.prisma.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== userId) {
      throw new NotFoundException('Address not found');
    }
    return this.prisma.address.delete({ where: { id: addressId } });
  }

  async updateProfile(userId: string, profileData: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.userProfile.update({
      where: { userId },
      data: profileData as any
    });
  }

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: {
          where: { isDefault: true }
        },
        achievements: {
          orderBy: { unlockedAt: 'desc' },
          take: 5
        },
        badges: {
          orderBy: { earnedAt: 'desc' },
          take: 5
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 7
        }
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      profile: user.profile,
      addresses: user.addresses,
      achievements: user.achievements,
      badges: user.badges,
      streaks: user.streaks,
      impactStats: user.impactStats
    };
  }

  async getUserAnalytics(userId: string) {
    return this.analyticsService.getUserAnalytics(userId);
  }

  async getUserDonations(userId: string, filters?: {
    status?: string;
    category?: string;
    page?: number;
    limit?: number;
  }) {
    return this.analyticsService.getUserDonations(userId, filters);
  }

  async getUserClaims(userId: string, filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    return this.analyticsService.getUserClaims(userId, filters);
  }

  // Gamification methods
  async getUserAchievements(userId: string) {
    return this.gamificationService.getUserAchievements(userId);
  }

  async unlockAchievement(userId: string, achievementData: {
    type: AchievementType;
    title: string;
    description: string;
    icon?: string;
    points: number;
    metadata?: any;
  }) {
    return this.gamificationService.unlockAchievement(userId, achievementData);
  }

  async getUserBadges(userId: string) {
    return this.gamificationService.getUserBadges(userId);
  }

  async awardBadge(userId: string, badgeData: {
    type: BadgeType;
    title: string;
    description: string;
    icon: string;
    color: string;
    metadata?: any;
  }) {
    return this.gamificationService.awardBadge(userId, badgeData);
  }

  async getUserStreaks(userId: string) {
    return this.gamificationService.getUserStreaks(userId);
  }

  async updateStreak(userId: string, type: string, activityDate: Date) {
    return this.gamificationService.updateStreak(userId, type, activityDate);
  }

  // Social connection methods
  async followUser(followerId: string, followingId: string) {
    return this.socialService.followUser(followerId, followingId);
  }

  async unfollowUser(followerId: string, followingId: string) {
    return this.socialService.unfollowUser(followerId, followingId);
  }

  async getFollowers(userId: string) {
    return this.socialService.getFollowers(userId);
  }

  async getFollowing(userId: string) {
    return this.socialService.getFollowing(userId);
  }

  // Preferences methods
  async updatePreferences(userId: string, preferencesData: any) {
    return this.preferencesService.updatePreferences(userId, preferencesData);
  }

  async getPreferences(userId: string) {
    return this.preferencesService.getPreferences(userId);
  }

  async updateDietaryPreferences(userId: string, dietaryData: any) {
    return this.preferencesService.updateDietaryPreferences(userId, dietaryData);
  }

  async getDietaryPreferences(userId: string) {
    return this.preferencesService.getDietaryPreferences(userId);
  }

  // Impact stats methods
  async addImpactStat(userId: string, impactData: {
    donationsMade?: number;
    donationsReceived?: number;
    claimsMade?: number;
    claimsReceived?: number;
    volunteerHours?: number;
    carbonSaved?: number;
    moneySaved?: number;
    peopleHelped?: number;
  }) {
    return this.impactService.addImpactStat(userId, impactData);
  }

  async getImpactStats(userId: string, days: number = 30) {
    return this.impactService.getImpactStats(userId, days);
  }

  // Social Feed methods
  async getSocialFeed(userId: string, page: number = 1, limit: number = 20) {
    return this.socialService.getSocialFeed(userId, page, limit);
  }

  async getSocialRecommendations(userId: string) {
    return this.socialService.getSocialRecommendations(userId);
  }

  async getSocialNotifications(userId: string) {
    return this.socialService.getSocialNotifications(userId);
  }

  async updateSocialSettings(userId: string, settings: any) {
    return this.socialService.updateSocialSettings(userId, settings);
  }

  async getSocialStats(userId: string) {
    return this.socialService.getSocialStats(userId);
  }

  async getSocialLeaderboard(userId: string) {
    return this.socialService.getSocialLeaderboard(userId);
  }

  async getSocialChallenges(userId: string) {
    return this.socialService.getSocialChallenges(userId);
  }

  async getSocialGroups(userId: string) {
    return this.socialService.getSocialGroups(userId);
  }

  async getSocialEvents(userId: string) {
    return this.socialService.getSocialEvents(userId);
  }

  async shareActivity(userId: string, activityData: any) {
    return this.socialService.shareActivity(userId, activityData);
  }

  async getMutualFollowers(userId: string, targetUserId: string) {
    return this.socialService.getMutualFollowers(userId, targetUserId);
  }


} 