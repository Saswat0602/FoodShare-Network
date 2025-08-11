import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { UserAnalyticsDto, DonationAnalyticsDto, GeographicAnalyticsDto } from '../dto/analytics.dto';

@Injectable()
export class AdminAnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getUserAnalytics(period: string): Promise<UserAnalyticsDto> {
    const days = this.parsePeriodToDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // User growth over time
    const userGrowthData = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    // Calculate cumulative growth
    let totalUsers = await this.prisma.user.count({
      where: { createdAt: { lt: startDate } }
    });

    const userGrowth = userGrowthData.map(item => {
      const newUsers = item._count.id;
      totalUsers += newUsers;
      return {
        date: item.createdAt.toISOString().split('T')[0],
        total: totalUsers,
        new: newUsers
      };
    });

    // Users by role with percentages
    const usersByRoleData = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { id: true }
    });

    const totalUserCount = usersByRoleData.reduce((sum, item) => sum + item._count.id, 0);
    const usersByRole = usersByRoleData.map(item => ({
      role: item.role,
      count: item._count.id,
      percentage: Math.round((item._count.id / totalUserCount) * 100)
    }));

    // Users by type
    const usersByType = await this.prisma.user.groupBy({
      by: ['userType'],
      _count: { id: true }
    }).then(data => data.map(item => ({
      type: item.userType,
      count: item._count.id
    })));

    // Active users over time (users who logged in within each day)
    const activeUsersData = await this.prisma.user.groupBy({
      by: ['lastLoginAt'],
      where: { 
        lastLoginAt: { gte: startDate },
        isActive: true
      },
      _count: { id: true },
      orderBy: { lastLoginAt: 'asc' }
    });

    const activeUsers = activeUsersData.map(item => ({
      date: item.lastLoginAt?.toISOString().split('T')[0] || '',
      active: item._count.id
    }));

    return {
      userGrowth,
      usersByRole,
      usersByType,
      activeUsers
    };
  }

  async getDonationAnalytics(period: string): Promise<DonationAnalyticsDto> {
    const days = this.parsePeriodToDays(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Donation stats over time
    const donationStatsData = await this.prisma.donation.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    const claimsData = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    const completedData = await this.prisma.claim.groupBy({
      by: ['createdAt'],
      where: { 
        createdAt: { gte: startDate },
        status: 'COMPLETED'
      },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    // Merge data by date
    const donationStats = donationStatsData.map(donation => {
      const date = donation.createdAt.toISOString().split('T')[0];
      const claims = claimsData.find(c => c.createdAt.toISOString().split('T')[0] === date)?._count.id || 0;
      const completed = completedData.find(c => c.createdAt.toISOString().split('T')[0] === date)?._count.id || 0;
      
      return {
        date,
        donations: donation._count.id,
        claims,
        completed
      };
    });

    // Donations by category with percentages
    const donationsByCategoryData = await this.prisma.donation.groupBy({
      by: ['category'],
      _count: { id: true }
    });

    const totalDonations = donationsByCategoryData.reduce((sum, item) => sum + item._count.id, 0);
    const donationsByCategory = donationsByCategoryData.map(item => ({
      category: item.category,
      count: item._count.id,
      percentage: Math.round((item._count.id / totalDonations) * 100)
    }));

    // Donations by urgency
    const donationsByUrgency = await this.prisma.donation.groupBy({
      by: ['urgency'],
      _count: { id: true }
    }).then(data => data.map(item => ({
      urgency: item.urgency,
      count: item._count.id
    })));

    // Calculate average pickup time
    const pickupTimes = await this.prisma.pickupAssignment.aggregate({
      where: { 
        createdAt: { gte: startDate },
        status: 'COMPLETED'
      },
      _avg: { 
        // Assuming we have a duration field or calculate from timestamps
        // For now, using a mock calculation
      }
    });

    // Calculate completion rate
    const totalClaimsCount = await this.prisma.claim.count({
      where: { createdAt: { gte: startDate } }
    });
    const completedClaimsCount = await this.prisma.claim.count({
      where: { 
        createdAt: { gte: startDate },
        status: 'COMPLETED'
      }
    });

    const completionRate = totalClaimsCount > 0 ? (completedClaimsCount / totalClaimsCount) * 100 : 0;

    return {
      donationStats,
      donationsByCategory,
      donationsByUrgency,
      averagePickupTime: 2.5, // Mock data - would be calculated from actual pickup logs
      completionRate: Math.round(completionRate)
    };
  }

  async getGeographicAnalytics(): Promise<GeographicAnalyticsDto> {
    // Donations by location
    const donationsByLocationData = await this.prisma.donation.groupBy({
      by: ['addressId'],
      _count: { id: true }
    });

    const addressIds = donationsByLocationData.map(item => item.addressId);
    const addresses = await this.prisma.address.findMany({
      where: { id: { in: addressIds } },
      select: {
        id: true,
        city: true,
        state: true,
        latitude: true,
        longitude: true
      }
    });

    const donationsByLocation = donationsByLocationData.map(donation => {
      const address = addresses.find(a => a.id === donation.addressId);
      return {
        city: address?.city || 'Unknown',
        state: address?.state || 'Unknown',
        count: donation._count.id,
        lat: address?.latitude || 0,
        lng: address?.longitude || 0
      };
    });

    // Top donating areas
    const topDonatingAreas = await this.prisma.address.findMany({
      include: {
        donations: {
          select: { id: true }
        },
        _count: {
          select: {
            donations: true
          }
        }
      },
      orderBy: {
        donations: {
          _count: 'desc'
        }
      },
      take: 10
    });

    const formattedTopAreas = await Promise.all(
      topDonatingAreas.map(async (area) => {
        const claimsCount = await this.prisma.claim.count({
          where: {
            donation: {
              addressId: area.id
            }
          }
        });

        return {
          area: `${area.city}, ${area.state}`,
          donations: area._count.donations,
          claims: claimsCount
        };
      })
    );

    return {
      donationsByLocation,
      topDonatingAreas: formattedTopAreas
    };
  }

  private parsePeriodToDays(period: string): number {
    switch (period) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case '1y': return 365;
      default: return 30;
    }
  }
}
