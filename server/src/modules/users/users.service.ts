import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AchievementType, BadgeType } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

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
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        achievements: {
          orderBy: { unlockedAt: 'desc' }
        },
        badges: {
          orderBy: { earnedAt: 'desc' }
        },
        streaks: true,
        impactStats: {
          orderBy: { date: 'desc' },
          take: 30
        },
        followers: true,
        following: true,
        donations: {
          where: {
            status: { in: ['COMPLETED', 'ACTIVE'] }
          }
        },
        claims: {
          where: {
            status: { in: ['COMPLETED', 'CONFIRMED'] }
          }
        },
        givenRatings: true,
        receivedRatings: true
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate comprehensive analytics
    const analytics = {
      // Basic stats
      totalDonations: user.profile?.totalDonations || 0,
      totalClaims: user.profile?.totalClaims || 0,
      totalVolunteerHours: user.profile?.totalVolunteerHours || 0,
      averageRating: user.profile?.averageRating || 0,
      totalRatings: user.profile?.totalRatings || 0,
      impactScore: user.profile?.impactScore || 0,

      // Achievement stats
      totalAchievements: user.achievements.length,
      totalBadges: user.badges.length,
      totalPoints: user.achievements.reduce((sum, achievement) => sum + achievement.points, 0),

      // Social stats
      followersCount: user.followers.length,
      followingCount: user.following.length,

      // Streak stats
      currentDonationStreak: user.streaks.find(s => s.type === 'donation')?.currentStreak || 0,
      longestDonationStreak: user.streaks.find(s => s.type === 'donation')?.longestStreak || 0,
      currentClaimStreak: user.streaks.find(s => s.type === 'claim')?.currentStreak || 0,
      longestClaimStreak: user.streaks.find(s => s.type === 'claim')?.longestStreak || 0,

      // Impact stats
      totalCarbonSaved: user.impactStats.reduce((sum, stat) => sum + stat.carbonSaved, 0),
      totalMoneySaved: user.impactStats.reduce((sum, stat) => sum + stat.moneySaved, 0),
      totalPeopleHelped: user.impactStats.reduce((sum, stat) => sum + stat.peopleHelped, 0),

      // Recent activity
      recentDonations: user.donations.length,
      recentClaims: user.claims.length,
      recentRatings: user.givenRatings.length,

      // Profile completeness
      profileCompleteness: this.calculateProfileCompleteness(user),

      // Monthly trends
      monthlyStats: this.calculateMonthlyStats(user.impactStats)
    };

    return {
      user: {
        ...user,
        password: undefined
      },
      analytics
    };
  }

  async getUserDonations(userId: string, filters?: {
    status?: string;
    category?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { donorId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where,
        include: {
          images: true,
          claims: {
            include: {
              claimant: {
                include: {
                  profile: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.donation.count({ where })
    ]);

    return {
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getUserClaims(userId: string, filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { claimantId: userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where,
        include: {
          donation: {
            include: {
              donor: {
                include: {
                  profile: true
                }
              },
              images: true
            }
          },
          pickupAssignments: {
            include: {
              volunteer: {
                include: {
                  profile: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.claim.count({ where })
    ]);

    return {
      claims,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // NEW: Achievement methods
  async getUserAchievements(userId: string) {
    return this.prisma.achievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: 'desc' }
    });
  }

  async unlockAchievement(userId: string, achievementData: {
    type: AchievementType;
    title: string;
    description: string;
    icon?: string;
    points: number;
    metadata?: any;
  }) {
    return this.prisma.achievement.create({
      data: {
        userId,
        ...achievementData
      }
    });
  }

  // NEW: Badge methods
  async getUserBadges(userId: string) {
    return this.prisma.badge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' }
    });
  }

  async awardBadge(userId: string, badgeData: {
    type: BadgeType;
    title: string;
    description: string;
    icon: string;
    color: string;
    metadata?: any;
  }) {
    return this.prisma.badge.create({
      data: {
        userId,
        ...badgeData
      }
    });
  }

  // NEW: Streak methods
  async getUserStreaks(userId: string) {
    return this.prisma.streak.findMany({
      where: { userId }
    });
  }

  async updateStreak(userId: string, type: string, activityDate: Date) {
    const existingStreak = await this.prisma.streak.findUnique({
      where: { userId_type: { userId, type } }
    });

    if (existingStreak) {
      const daysSinceLastActivity = Math.floor(
        (activityDate.getTime() - existingStreak.lastActivityDate!.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceLastActivity === 1) {
        // Continue streak
        const newCurrentStreak = existingStreak.currentStreak + 1;
        const newLongestStreak = Math.max(existingStreak.longestStreak, newCurrentStreak);

        return this.prisma.streak.update({
          where: { userId_type: { userId, type } },
          data: {
            currentStreak: newCurrentStreak,
            longestStreak: newLongestStreak,
            lastActivityDate: activityDate
          }
        });
      } else if (daysSinceLastActivity > 1) {
        // Reset streak
        return this.prisma.streak.update({
          where: { userId_type: { userId, type } },
          data: {
            currentStreak: 1,
            lastActivityDate: activityDate
          }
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
          lastActivityDate: activityDate
        }
      });
    }
  }

  // NEW: Social connection methods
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

  async unfollowUser(followerId: string, followingId: string) {
    return this.prisma.userFollow.delete({
      where: { followerId_followingId: { followerId, followingId } }
    });
  }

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

  // NEW: Preferences methods
  async updatePreferences(userId: string, preferencesData: any) {
    return this.prisma.userPreferences.upsert({
      where: { userId },
      update: preferencesData,
      create: {
        userId,
        ...preferencesData
      }
    });
  }

  async getPreferences(userId: string) {
    return this.prisma.userPreferences.findUnique({
      where: { userId }
    });
  }

  // NEW: Dietary preferences methods
  async updateDietaryPreferences(userId: string, dietaryData: any) {
    return this.prisma.dietaryPreference.upsert({
      where: { userId },
      update: dietaryData,
      create: {
        userId,
        ...dietaryData
      }
    });
  }

  async getDietaryPreferences(userId: string) {
    return this.prisma.dietaryPreference.findUnique({
      where: { userId }
    });
  }

  // NEW: Impact stats methods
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
    return this.prisma.impactStat.create({
      data: {
        userId,
        date: new Date(),
        ...impactData
      }
    });
  }

  async getImpactStats(userId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.impactStat.findMany({
      where: {
        userId,
        date: {
          gte: startDate
        }
      },
      orderBy: { date: 'desc' }
    });
  }

  // Helper methods
  private calculateProfileCompleteness(user: any): number {
    const profile = user.profile;
    if (!profile) return 0;

    const fields = [
      profile.firstName,
      profile.lastName,
      profile.bio,
      profile.avatar,
      user.email,
      user.phone,
      profile.organizationName,
      user.addresses?.length > 0
    ];

    const completedFields = fields.filter(Boolean).length;
    return Math.round((completedFields / fields.length) * 100);
  }

  private calculateMonthlyStats(impactStats: any[]): any {
    const monthlyData = {};
    
    impactStats.forEach(stat => {
      const month = stat.date.toISOString().slice(0, 7); // YYYY-MM format
      if (!monthlyData[month]) {
        monthlyData[month] = {
          donationsMade: 0,
          donationsReceived: 0,
          claimsMade: 0,
          claimsReceived: 0,
          volunteerHours: 0,
          carbonSaved: 0,
          moneySaved: 0,
          peopleHelped: 0
        };
      }

      monthlyData[month].donationsMade += stat.donationsMade;
      monthlyData[month].donationsReceived += stat.donationsReceived;
      monthlyData[month].claimsMade += stat.claimsMade;
      monthlyData[month].claimsReceived += stat.claimsReceived;
      monthlyData[month].volunteerHours += stat.volunteerHours;
      monthlyData[month].carbonSaved += stat.carbonSaved;
      monthlyData[month].moneySaved += stat.moneySaved;
      monthlyData[month].peopleHelped += stat.peopleHelped;
    });

    return monthlyData;
  }
} 