import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { UserRole, UserType, VerificationStatus } from '@prisma/client';
import { DashboardStatsDto } from './dto/dashboard-stats.dto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(): Promise<DashboardStatsDto> {
    const [
      totalUsers,
      totalDonations,
      totalClaims,
      _totalReports, // Prefixed with _ to indicate intentionally unused
      pendingVerifications,
      _activeUsers, // Prefixed with _ to indicate intentionally unused
      _totalRatings, // Prefixed with _ to indicate intentionally unused
      _systemSettings, // Prefixed with _ to indicate intentionally unused
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.prisma.report.count(),
      this.prisma.verificationDocument.count({
        where: { status: VerificationStatus.PENDING },
      }),
      this.prisma.user.count({
        where: { isActive: true },
      }),
      this.prisma.rating.count(),
      this.prisma.systemSetting.findMany({
        where: { isPublic: true },
      }),
    ]);

    // Get recent activity
    const _recentActivity = await this.prisma.activityLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });

    // Get user growth trends
    const _userGrowth = await this.getUserGrowthTrends(30);

    // Get donation trends
    const _donationTrends = await this.getDonationTrends(30);

    // Calculate impact metrics
    const [foodSavedData, co2Data, peopleHelpedData] = await Promise.all([
      this.prisma.donation.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { quantity: true },
      }),
      this.prisma.impactStat.aggregate({
        _sum: { carbonSaved: true },
      }),
      this.prisma.claim.count({
        where: { status: 'COMPLETED' },
      }),
    ]);

    // Count volunteers
    const totalVolunteers = await this.prisma.user.count({
      where: { role: UserRole.VOLUNTEER },
    });

    // Count active donations
    const activeDonations = await this.prisma.donation.count({
      where: { status: 'ACTIVE' },
    });

    // Count completed pickups
    const completedPickups = await this.prisma.pickupAssignment.count({
      where: { status: 'COMPLETED' },
    });

    return {
      totalUsers,
      totalDonations,
      totalClaims,
      totalVolunteers,
      activeDonations,
      completedPickups,
      pendingVerifications,
      impactMetrics: {
        foodSaved: Math.round(foodSavedData._sum.quantity || 0),
        co2Reduced: Math.round(co2Data._sum.carbonSaved || 0),
        peopleHelped: peopleHelpedData,
      },
    };
  }

  async getUserManagement(
    filters: {
      page?: number;
      limit?: number;
      role?: UserRole;
      userType?: UserType;
      isActive?: boolean;
      isVerified?: boolean;
      search?: string;
    } = {},
  ) {
    const {
      page = 1,
      limit = 20,
      role,
      userType,
      isActive,
      isVerified,
      search,
    } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (role) {
      whereClause.role = role;
    }

    if (userType) {
      whereClause.userType = userType;
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive;
    }

    if (isVerified !== undefined) {
      whereClause.isVerified = isVerified;
    }

    if (search) {
      whereClause.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { firstName: { contains: search, mode: 'insensitive' } } },
        { profile: { lastName: { contains: search, mode: 'insensitive' } } },
        {
          profile: {
            organizationName: { contains: search, mode: 'insensitive' },
          },
        },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: whereClause,
        include: {
          profile: {
            select: {
              firstName: true,
              lastName: true,
              displayName: true,
              organizationName: true,
              avatar: true,
              averageRating: true,
              totalRatings: true,
              totalDonations: true,
              totalClaims: true,
            },
          },
          _count: {
            select: {
              donations: true,
              claims: true,
              reportsMade: true,
              reportsReceived: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.user.count({ where: whereClause }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateUserStatus(
    userId: string,
    adminId: string,
    updates: {
      isActive?: boolean;
      isVerified?: boolean;
      verificationStatus?: VerificationStatus;
      role?: UserRole;
    },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent admin from changing their own role
    if (userId === adminId && updates.role) {
      throw new BadRequestException('Cannot change your own role');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: updates,
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            displayName: true,
            organizationName: true,
            avatar: true,
          },
        },
      },
    });
  }

  async getSystemSettings() {
    return this.prisma.systemSetting.findMany({
      orderBy: { category: 'asc' },
    });
  }

  async updateSystemSetting(key: string, value: string, _adminId: string) {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundException('System setting not found');
    }

    return this.prisma.systemSetting.update({
      where: { key },
      data: { value },
    });
  }

  async updateSystemSettings(
    settings: Array<{ key: string; value: string }>,
    _adminId: string,
  ) {
    const updatePromises = settings.map((setting) =>
      this.prisma.systemSetting.update({
        where: { key: setting.key },
        data: { value: setting.value, updatedAt: new Date() },
      }),
    );
    return Promise.all(updatePromises);
  }

  async getModerationQueue() {
    const [pendingReports, pendingVerifications, flaggedRatings] =
      await Promise.all([
        this.prisma.report.findMany({
          where: { status: 'PENDING' },
          include: {
            reporter: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                    displayName: true,
                  },
                },
              },
            },
            reportedUser: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                    displayName: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
          take: 20,
        }),
        this.prisma.verificationDocument.findMany({
          where: { status: VerificationStatus.PENDING },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                    displayName: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
          take: 20,
        }),
        this.prisma.rating.findMany({
          where: { isFlagged: true },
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
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        }),
      ]);

    return {
      pendingReports,
      pendingVerifications,
      flaggedRatings,
    };
  }

  async getAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [userStats, donationStats, claimStats, reportStats, ratingStats] =
      await Promise.all([
        this.getUserAnalytics(startDate),
        this.getDonationAnalytics(startDate),
        this.getClaimAnalytics(startDate),
        this.getReportAnalytics(startDate),
        this.getRatingAnalytics(startDate),
      ]);

    return {
      userStats,
      donationStats,
      claimStats,
      reportStats,
      ratingStats,
    };
  }

  async getUserAnalytics(startDate: Date) {
    const _userGrowth = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    const userRoles = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
    });

    const userTypes = await this.prisma.user.groupBy({
      by: ['userType'],
      _count: { userType: true },
    });

    const verificationStatus = await this.prisma.user.groupBy({
      by: ['verificationStatus'],
      _count: { verificationStatus: true },
    });

    return {
      userGrowth: _userGrowth.map(
        (item: { createdAt: Date; _count: { createdAt: number } }) => ({
          date: item.createdAt,
          count: item._count.createdAt,
        }),
      ),
      userRoles,
      userTypes,
      verificationStatus,
    };
  }

  async getDonationAnalytics(startDate: Date) {
    const _donationTrends = await this.prisma.donation.groupBy({
      by: ['createdAt', 'status'],
      where: { createdAt: { gte: startDate } },
      _count: { status: true },
    });

    const donationCategories = await this.prisma.donation.groupBy({
      by: ['category'],
      _count: { category: true },
    });

    const donationUrgency = await this.prisma.donation.groupBy({
      by: ['urgency'],
      _count: { urgency: true },
    });

    return {
      donationTrends: _donationTrends,
      donationCategories,
      donationUrgency,
    };
  }

  async getClaimAnalytics(startDate: Date) {
    const claimTrends = await this.prisma.claim.groupBy({
      by: ['createdAt', 'status'],
      where: { createdAt: { gte: startDate } },
      _count: { status: true },
    });

    return {
      claimTrends,
    };
  }

  async getReportAnalytics(startDate: Date) {
    const reportTrends = await this.prisma.report.groupBy({
      by: ['createdAt', 'type'],
      where: { createdAt: { gte: startDate } },
      _count: { type: true },
    });

    const reportStatus = await this.prisma.report.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    return {
      reportTrends,
      reportStatus,
    };
  }

  async getRatingAnalytics(startDate: Date) {
    const ratingTrends = await this.prisma.rating.groupBy({
      by: ['createdAt', 'type'],
      where: { createdAt: { gte: startDate } },
      _count: { type: true },
    });

    const ratingDistribution = await this.prisma.rating.groupBy({
      by: ['score'],
      _count: { score: true },
    });

    return {
      ratingTrends,
      ratingDistribution,
    };
  }

  async getUserGrowthTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map((trend) => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  async getDonationTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.donation.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map((trend) => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  async getClaimTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { createdAt: true },
    });

    return trends.map((trend) => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }

  async getSystemHealth() {
    const [
      databaseConnection,
      activeConnections,
      systemUptime,
      memoryUsage,
      diskUsage,
    ] = await Promise.all([
      this.checkDatabaseConnection(),
      this.getActiveConnections(),
      this.getSystemUptime(),
      this.getMemoryUsage(),
      this.getDiskUsage(),
    ]);

    return {
      databaseConnection,
      activeConnections,
      systemUptime,
      memoryUsage,
      diskUsage,
      status: 'healthy', // This would be determined by the checks above
    };
  }

  private async checkDatabaseConnection() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'connected', latency: 'low' };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      return { status: 'disconnected', error: errorMessage };
    }
  }

  private async getActiveConnections() {
    // This would typically query the database for active connections
    return { count: 10, maxConnections: 100 };
  }

  private async getSystemUptime() {
    return {
      uptime: process.uptime(),
      startTime: new Date(Date.now() - process.uptime() * 1000),
    };
  }

  private async getMemoryUsage() {
    const usage = process.memoryUsage();
    return {
      rss: usage.rss,
      heapTotal: usage.heapTotal,
      heapUsed: usage.heapUsed,
      external: usage.external,
    };
  }

  private async getDiskUsage() {
    // This would typically use a library like diskusage
    return { free: 1000000000, total: 10000000000 }; // Mock data
  }

  async exportData(entityType: string, format: 'csv' | 'json' = 'json') {
    let data: any[];

    switch (entityType) {
      case 'users':
        data = await this.prisma.user.findMany({
          include: {
            profile: true,
          },
        });
        break;
      case 'donations':
        data = await this.prisma.donation.findMany({
          include: {
            donor: {
              include: {
                profile: true,
              },
            },
            address: true,
          },
        });
        break;
      case 'claims':
        data = await this.prisma.claim.findMany({
          include: {
            claimant: {
              include: {
                profile: true,
              },
            },
            donation: true,
          },
        });
        break;
      default:
        throw new BadRequestException('Invalid entity type');
    }

    if (format === 'csv') {
      return this.convertToCSV(data);
    }

    return data;
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map((header) => {
        const value = row[header];
        return typeof value === 'string' ? `"${value}"` : value;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }
}
