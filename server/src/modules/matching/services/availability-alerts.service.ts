import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { CreateAvailabilityAlertDto } from '../dto/create-availability-alert.dto';
import { UpdateAvailabilityAlertDto } from '../dto/update-availability-alert.dto';

@Injectable()
export class AvailabilityAlertsService {
  constructor(private prisma: PrismaService) {}

  async getAvailabilityAlerts(userId: string) {
    const alerts = await this.prisma.availabilityAlert.findMany({
      where: { userId },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      alerts,
      totalAlerts: alerts.length,
      activeAlerts: alerts.filter((alert) => alert.isActive).length,
    };
  }

  async createAvailabilityAlert(
    userId: string,
    alertDto: CreateAvailabilityAlertDto,
  ) {
    const {
      category,
      subcategory,
      location,
      radius,
      urgency,
      quantity,
      unit,
      dietaryRestrictions,
      specialRequirements,
      notificationPreferences,
    } = alertDto;

    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create availability alert
    const alert = await this.prisma.availabilityAlert.create({
      data: {
        userId,
        category,
        subcategory,
        location,
        radius: radius || 10,
        urgency,
        quantity,
        unit,
        dietaryRestrictions: dietaryRestrictions || [],
        specialRequirements: specialRequirements || [],
        notificationPreferences: notificationPreferences || {
          email: true,
          push: true,
          sms: false,
        },
        isActive: true,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    return {
      alert,
      message: 'Availability alert created successfully',
    };
  }

  async updateAvailabilityAlert(
    userId: string,
    alertId: string,
    updateDto: UpdateAvailabilityAlertDto,
  ) {
    // Check if alert exists and belongs to user
    const existingAlert = await this.prisma.availabilityAlert.findFirst({
      where: {
        id: alertId,
        userId,
      },
    });

    if (!existingAlert) {
      throw new NotFoundException('Availability alert not found');
    }

    // Update alert
    const updatedAlert = await this.prisma.availabilityAlert.update({
      where: { id: alertId },
      data: updateDto,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    return {
      alert: updatedAlert,
      message: 'Availability alert updated successfully',
    };
  }

  async deleteAvailabilityAlert(userId: string, alertId: string) {
    // Check if alert exists and belongs to user
    const existingAlert = await this.prisma.availabilityAlert.findFirst({
      where: {
        id: alertId,
        userId,
      },
    });

    if (!existingAlert) {
      throw new NotFoundException('Availability alert not found');
    }

    // Delete alert
    await this.prisma.availabilityAlert.delete({
      where: { id: alertId },
    });

    return {
      message: 'Availability alert deleted successfully',
    };
  }

  async toggleAlertStatus(userId: string, alertId: string) {
    // Check if alert exists and belongs to user
    const existingAlert = await this.prisma.availabilityAlert.findFirst({
      where: {
        id: alertId,
        userId,
      },
    });

    if (!existingAlert) {
      throw new NotFoundException('Availability alert not found');
    }

    // Toggle status
    const updatedAlert = await this.prisma.availabilityAlert.update({
      where: { id: alertId },
      data: {
        isActive: !existingAlert.isActive,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    return {
      alert: updatedAlert,
      message: `Availability alert ${updatedAlert.isActive ? 'activated' : 'deactivated'} successfully`,
    };
  }

  async checkForMatches(alertId: string) {
    const alert = await this.prisma.availabilityAlert.findUnique({
      where: { id: alertId },
      include: {
        user: {
          include: {
            addresses: true,
          },
        },
      },
    });

    if (!alert || !alert.isActive) {
      return { matches: [], totalMatches: 0 };
    }

    // Build query for matching donations
    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
    };

    // Apply category filter
    if (alert.category) {
      where.category = alert.category;
    }

    // Apply subcategory filter
    if (alert.subcategory) {
      where.subcategory = alert.subcategory;
    }

    // Apply urgency filter
    if (alert.urgency) {
      where.urgency = alert.urgency;
    }

    // Apply dietary restrictions
    if (alert.dietaryRestrictions?.length > 0) {
      where.NOT = {
        allergens: { hasSome: alert.dietaryRestrictions },
      };
    }

    // Get matching donations
    const donations = await this.prisma.donation.findMany({
      where,
      include: {
        donor: {
          include: {
            profile: true,
            addresses: true,
          },
        },
        images: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: [{ urgency: 'desc' }, { publishedAt: 'desc' }],
      take: 20,
    });

    // Filter by location if specified
    let filteredDonations = donations;
    if (alert.location && alert.radius) {
      filteredDonations = donations.filter((donation) => {
        if (!donation.donor.addresses?.[0]) return false;

        const distance = this.calculateDistance(
          alert.location,
          donation.donor.addresses[0],
        );

        return distance <= alert.radius;
      });
    }

    return {
      matches: filteredDonations,
      totalMatches: filteredDonations.length,
      alert,
    };
  }

  private calculateDistance(alertLocation: any, donorAddress: any): number {
    const lat1 = alertLocation.latitude;
    const lon1 = alertLocation.longitude;
    const lat2 = donorAddress.latitude;
    const lon2 = donorAddress.longitude;

    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
