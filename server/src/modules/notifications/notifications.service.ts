import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { PushNotificationService } from './push-notification.service';
import { EmailNotificationService } from './email-notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

import { NotificationType, NotificationPriority } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private pushNotificationService: PushNotificationService,
    private emailNotificationService: EmailNotificationService,
  ) {}

  async sendNotification(notificationData: CreateNotificationDto) {
    // Create notification record
    const notification = await this.prisma.notification.create({
      data: notificationData,
    });

    // Get user's notification settings
    const userSettings = await this.prisma.notificationSettings.findUnique({
      where: { userId: notificationData.userId },
    });

    // Send push notification if enabled
    if (userSettings?.pushEnabled && userSettings.pushTokens.length > 0) {
      try {
        await this.pushNotificationService.sendToTokens(
          userSettings.pushTokens,
          {
            title: notification.title,
            body: notification.message,
            data: notification.data as any,
          },
        );

        // Update notification as pushed
        await this.prisma.notification.update({
          where: { id: notification.id },
          data: { isPushed: true },
        });
      } catch (error: unknown) {
        await this.prisma.notification.update({
          where: { id: notification.id },
          data: {
            isPushed: true,
            pushError: error instanceof Error ? error.message : String(error),
          },
        });
      }
    }

    // Send email notification if enabled
    if (userSettings?.emailEnabled) {
      try {
        await this.emailNotificationService.sendNotificationEmail(notification);
      } catch (error: unknown) {
        console.error('Email notification failed:', error);
      }
    }

    return notification;
  }

  async getUserNotifications(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      unreadOnly?: boolean;
      type?: NotificationType;
    },
  ) {
    const { page = 1, limit = 20, unreadOnly = false, type } = filters;

    const whereClause: any = {
      userId,
      isDeleted: false,
    };

    if (unreadOnly) {
      whereClause.isRead = false;
    }

    if (type) {
      whereClause.type = type;
    }

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.notification.count({
        where: whereClause,
      }),
    ]);

    const unreadCount = await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
        isDeleted: false,
      },
    });

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    };
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
        isDeleted: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return {
      message: 'All notifications marked as read',
      updatedCount: result.count,
    };
  }

  async getNotificationSettings(userId: string) {
    let settings = await this.prisma.notificationSettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      // Create default settings
      settings = await this.prisma.notificationSettings.create({
        data: {
          userId,
          pushEnabled: true,
          emailEnabled: true,
          smsEnabled: false,
          newDonations: true,
          pickupReminders: true,
          ratings: true,
          systemMessages: true,
          marketing: false,
          quietHoursEnabled: false,
        },
      });
    }

    return settings;
  }

  async updateNotificationSettings(userId: string, settings: any) {
    return this.prisma.notificationSettings.upsert({
      where: { userId },
      update: settings,
      create: {
        userId,
        ...settings,
      },
    });
  }

  async addPushToken(userId: string, token: string) {
    const settings = await this.getNotificationSettings(userId);

    if (!settings.pushTokens.includes(token)) {
      await this.prisma.notificationSettings.update({
        where: { userId },
        data: {
          pushTokens: {
            push: token,
          },
        },
      });
    }

    return { message: 'Push token added successfully' };
  }

  async removePushToken(userId: string, token: string) {
    const settings = await this.getNotificationSettings(userId);

    const updatedTokens = settings.pushTokens.filter((t) => t !== token);

    await this.prisma.notificationSettings.update({
      where: { userId },
      data: {
        pushTokens: updatedTokens,
      },
    });

    return { message: 'Push token removed successfully' };
  }

  // Helper methods for specific notification types
  async notifyNewDonation(donation: any) {
    // Notify nearby charities about new donation
    const nearbyCharities = await this.findNearbyCharities(
      donation.address.latitude,
      donation.address.longitude,
    );

    for (const charity of nearbyCharities) {
      await this.sendNotification({
        userId: charity.id,
        type: NotificationType.NEW_DONATION,
        priority: NotificationPriority.MEDIUM,
        title: 'New Donation Available',
        message: `${donation.title} is available for pickup`,
        data: { donationId: donation.id },
      });
    }
  }

  async notifyPickupReminder(claim: any) {
    await this.sendNotification({
      userId: claim.claimantId,
      type: NotificationType.PICKUP_REMINDER,
      priority: NotificationPriority.HIGH,
      title: 'Pickup Reminder',
      message: `Don't forget to pick up your claimed donation: ${claim.donation.title}`,
      data: { claimId: claim.id, donationId: claim.donationId },
    });
  }

  async notifyRatingReceived(userId: string, rating: any) {
    await this.sendNotification({
      userId,
      type: NotificationType.RATING_RECEIVED,
      priority: NotificationPriority.MEDIUM,
      title: 'New Rating Received',
      message: `You received a ${rating.score}-star rating`,
      data: { ratingId: rating.id },
    });
  }

  private async findNearbyCharities(
    latitude: number,
    longitude: number,
    _radius: number = 10,
  ) {
    // This would use a geospatial query to find charities within radius
    // For now, returning all charities
    return this.prisma.user.findMany({
      where: {
        role: 'RECIPIENT',
        isActive: true,
        notificationSettings: {
          newDonations: true,
        },
      },
      include: {
        notificationSettings: true,
      },
    });
  }
}
