import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { AchievementType, BadgeType, UserRole, Prisma } from '@prisma/client';
import { AnalyticsService } from './services/analytics.service';
import { GamificationService } from './services/gamification.service';
import { SocialService } from './services/social.service';
import { PreferencesService } from './services/preferences.service';
import { ImpactService } from './services/impact.service';
import { CreateUserData, UpdateUserData } from '../../types/users';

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
          take: 10,
        },
        badges: {
          orderBy: { earnedAt: 'desc' },
          take: 10,
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 30,
        },
        followers: {
          include: {
            follower: {
              include: {
                profile: true,
              },
            },
          },
        },
        following: {
          include: {
            following: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true,
      },
    });
  }

  async create(createUserData: CreateUserData) {
    return this.prisma.user.create({
      data: createUserData,
      include: {
        profile: true,
        addresses: true,
      },
    });
  }

  async update(id: string, updateUserData: UpdateUserData) {
    return this.prisma.user.update({
      where: { id },
      data: updateUserData,
      include: {
        profile: true,
        addresses: true,
      },
    });
  }

  async addAddress(userId: string, addressData: CreateAddressDto) {
    return this.prisma.address.create({
      data: {
        ...addressData,
        userId,
      },
    });
  }

  async updateAddress(
    userId: string,
    addressId: string,
    addressData: Partial<CreateAddressDto>,
  ) {
    const address = await this.prisma.address.findUnique({
      where: { id: addressId },
    });
    if (!address || address.userId !== userId) {
      throw new NotFoundException('Address not found');
    }
    return this.prisma.address.update({
      where: { id: addressId },
      data: addressData,
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.prisma.address.findUnique({
      where: { id: addressId },
    });
    if (!address || address.userId !== userId) {
      throw new NotFoundException('Address not found');
    }
    return this.prisma.address.delete({ where: { id: addressId } });
  }

  async getUserAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });
  }

  async updateProfile(userId: string, profileData: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.userProfile.update({
      where: { userId },
      data: profileData as Prisma.UserProfileUpdateInput,
    });
  }

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: {
          where: { isDefault: true },
        },
        achievements: {
          orderBy: { unlockedAt: 'desc' },
          take: 5,
        },
        badges: {
          orderBy: { earnedAt: 'desc' },
          take: 5,
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 7,
        },
      },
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
      impactStats: user.impactStats,
    };
  }

  async getUserAnalytics(userId: string) {
    return this.analyticsService.getUserAnalytics(userId);
  }

  async getUserDonations(
    userId: string,
    filters?: {
      status?: string;
      category?: string;
      page?: number;
      limit?: number;
    },
  ) {
    return this.analyticsService.getUserDonations(userId, filters);
  }

  async getUserClaims(
    userId: string,
    filters?: {
      status?: string;
      page?: number;
      limit?: number;
    },
  ) {
    return this.analyticsService.getUserClaims(userId, filters);
  }

  // Gamification methods
  async getUserAchievements(userId: string) {
    return this.gamificationService.getUserAchievements(userId);
  }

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
    return this.gamificationService.unlockAchievement(userId, achievementData);
  }

  async getUserBadges(userId: string) {
    return this.gamificationService.getUserBadges(userId);
  }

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
    return this.preferencesService.updateDietaryPreferences(
      userId,
      dietaryData,
    );
  }

  async getDietaryPreferences(userId: string) {
    return this.preferencesService.getDietaryPreferences(userId);
  }

  // Impact stats methods
  async addImpactStat(
    userId: string,
    impactData: {
      donationsMade?: number;
      donationsReceived?: number;
      claimsMade?: number;
      claimsReceived?: number;
      volunteerHours?: number;
      carbonSaved?: number;
      moneySaved?: number;
      peopleHelped?: number;
    },
  ) {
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

  async getUserStats(userId: string) {
    // Get total donations count
    const totalDonations = await this.prisma.donation.count({
      where: { donorId: userId },
    });

    // Get total claims count
    const totalClaims = await this.prisma.claim.count({
      where: { claimantId: userId },
    });

    // Get recent activity (last 5 donations and claims)
    const recentDonations = await this.prisma.donation.findMany({
      where: { donorId: userId },
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    const recentClaims = await this.prisma.claim.findMany({
      where: { claimantId: userId },
      select: {
        id: true,
        donation: {
          select: {
            title: true,
          },
        },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Combine and format recent activity
    const recentActivity = [
      ...recentDonations.map((d) => ({
        id: d.id,
        type: 'donation' as const,
        title: d.title,
        date: d.createdAt.toISOString(),
      })),
      ...recentClaims.map((c) => ({
        id: c.id,
        type: 'claim' as const,
        title: c.donation.title,
        date: c.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10); // Get top 10 most recent

    return {
      totalDonations,
      totalClaims,
      recentActivity,
    };
  }

  /**
   * Change user role with proper validation and capability updates
   */
  async changeRole(userId: string, changeRoleDto: ChangeRoleDto) {
    const {
      newRole,
      reason: _reason,
      updateCapabilities = true,
    } = changeRoleDto;
    // TODO: Use reason for audit logging

    // Get current user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate role change
    if (user.role === newRole) {
      throw new BadRequestException('User already has this role');
    }

    // Define role-specific capabilities
    const roleCapabilities = {
      [UserRole.DONOR]: {
        canMakeDonations: true,
        canReceiveDonations: false,
        canVolunteer: false,
      },
      [UserRole.RECIPIENT]: {
        canMakeDonations: false,
        canReceiveDonations: true,
        canVolunteer: false,
      },
      [UserRole.BOTH]: {
        canMakeDonations: true,
        canReceiveDonations: true,
        canVolunteer: true,
      },
      [UserRole.VOLUNTEER]: {
        canMakeDonations: false,
        canReceiveDonations: false,
        canVolunteer: true,
      },
      [UserRole.ADMIN]: {
        canMakeDonations: false,
        canReceiveDonations: false,
        canVolunteer: false,
      },
    };

    // Update user role
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: newRole,
        profile: updateCapabilities
          ? {
              update: {
                ...roleCapabilities[newRole],
              },
            }
          : undefined,
      },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true,
      },
    });

    // Log role change for audit purposes
    await this.prisma.auditLog.create({
      data: {
        userId: userId,
        entity: 'user',
        entityId: userId,
        action: 'ROLE_CHANGE',
        oldValues: { role: user.role },
        newValues: { role: newRole },
        changedFields: ['role'],
        ipAddress: 'system',
        userAgent: 'system',
      },
    });

    // Create achievement for role change if it's a significant change
    if (newRole === UserRole.BOTH) {
      await this.gamificationService.createAchievement(userId, {
        type: AchievementType.SPECIAL_RECOGNITION,
        title: 'Community Builder',
        description: 'Started participating as both donor and recipient',
        points: 50,
        icon: 'exchange',
      });
    }

    return {
      message: 'Role changed successfully',
      user: updatedUser,
      oldRole: user.role,
      newRole: newRole,
    };
  }

  /**
   * Get available roles for user to change to
   */
  async getAvailableRoles(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const allRoles = Object.values(UserRole);
    const availableRoles = allRoles.filter((role) => role !== user.role);

    return {
      currentRole: user.role,
      availableRoles: availableRoles.map((role) => ({
        role: role,
        name: this.getRoleDisplayName(role),
        description: this.getRoleDescription(role),
        capabilities: this.getRoleCapabilities(role),
      })),
    };
  }

  /**
   * Get role display name
   */
  private getRoleDisplayName(role: UserRole): string {
    const roleNames = {
      [UserRole.DONOR]: 'Food Donor',
      [UserRole.RECIPIENT]: 'Food Recipient',
      [UserRole.BOTH]: 'Donor & Recipient',
      [UserRole.VOLUNTEER]: 'Volunteer',
      [UserRole.ADMIN]: 'Administrator',
    };
    return roleNames[role] || role;
  }

  /**
   * Get role description
   */
  private getRoleDescription(role: UserRole): string {
    const roleDescriptions = {
      [UserRole.DONOR]: 'Share surplus food with those in need',
      [UserRole.RECIPIENT]: 'Receive food donations from generous donors',
      [UserRole.BOTH]:
        'Share food when you have surplus and receive when you need',
      [UserRole.VOLUNTEER]: 'Help coordinate pickups and support the community',
      [UserRole.ADMIN]: 'Manage platform operations and user accounts',
    };
    return roleDescriptions[role] || '';
  }

  /**
   * Get role capabilities
   */
  private getRoleCapabilities(role: UserRole) {
    const capabilities = {
      [UserRole.DONOR]: [
        'Create donations',
        'Manage pickup schedules',
        'Track donation history',
      ],
      [UserRole.RECIPIENT]: [
        'Browse donations',
        'Claim food',
        'Schedule pickups',
      ],
      [UserRole.BOTH]: [
        'Create donations',
        'Browse donations',
        'Claim food',
        'Volunteer',
      ],
      [UserRole.VOLUNTEER]: [
        'Coordinate pickups',
        'Route planning',
        'Community outreach',
      ],
      [UserRole.ADMIN]: [
        'User management',
        'Content moderation',
        'System administration',
      ],
    };
    return capabilities[role] || [];
  }

  /**
   * Upload user avatar
   */
  async uploadAvatar(userId: string, avatarUrl: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update profile with new avatar
    await this.prisma.userProfile.update({
      where: { userId },
      data: { avatar: avatarUrl },
    });

    // Log the activity
    await this.prisma.activityLog.create({
      data: {
        userId,
        entity: 'user',
        entityId: userId,
        action: 'AVATAR_UPDATED',
        description: 'User updated their profile avatar',
        metadata: { avatarUrl },
      },
    });

    return { message: 'Avatar updated successfully', avatar: avatarUrl };
  }
}
