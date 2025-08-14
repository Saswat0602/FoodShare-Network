import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { BroadcastNotificationDto, SystemStatsDto } from '../dto/notifications.dto';
import { NotificationPriority, NotificationType as PrismaNotificationType } from '@prisma/client';

@Injectable()
export class AdminNotificationsService {
  constructor(private prisma: PrismaService) {}

  async broadcastNotification(broadcastDto: BroadcastNotificationDto, adminId: string): Promise<{ sent: number; failed: number }> {
    const { title, message, type, targetRole, targetUsers } = broadcastDto;

    // Determine target users
    let userWhereClause: any = {};

    if (targetRole) {
      userWhereClause.role = targetRole;
    }

    if (targetUsers && targetUsers.length > 0) {
      userWhereClause.id = { in: targetUsers };
    }

    const users = await this.prisma.user.findMany({
      where: {
        ...userWhereClause,
        isActive: true,
        // Only send to users who haven't opted out of system notifications
        notificationSettings: {
          systemNotifications: true
        }
      },
      select: { id: true, email: true }
    });

    let sent = 0;
    let failed = 0;

    // Map frontend notification type to Prisma enum
    const notificationType = this.mapNotificationType(type);
    const priority = this.mapNotificationPriority(type);

    // Create notifications for each user
    const notificationPromises = users.map(async (user) => {
      try {
        await this.prisma.notification.create({
          data: {
            userId: user.id,
            type: notificationType,
            priority,
            title,
            message,
            isRead: false,
            data: {
              source: 'admin_broadcast',
              adminId,
              broadcastType: type
            }
          }
        });

        // Optional: Send email notification for important announcements
        if (type === 'error' || type === 'warning') {
          // Here you would integrate with email service
          // await this.emailService.sendSystemNotification(user.email, title, message);
        }

        sent++;
      } catch (error) {
        console.error(`Failed to send notification to user ${user.id}:`, error);
        failed++;
      }
    });

    await Promise.all(notificationPromises);

    // Log the broadcast action
    await this.prisma.activityLog.create({
      data: {
        userId: adminId,
        action: 'BROADCAST_NOTIFICATION',
        description: `Broadcasted notification: ${title}`,
        entity: 'notification',
        metadata: {
          title,
          type,
          targetRole,
          targetUsers: targetUsers?.length || 0,
          sent,
          failed
        }
      }
    });

    return { sent, failed };
  }

  async getSystemStats(): Promise<SystemStatsDto> {
    const [
      userCount,
      donationCount,
      claimCount,
      activeSessionCount,
      todayActivityCount
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.donation.count(),
      this.prisma.claim.count(),
      this.getActiveSessionCount(),
      this.getTodayActivityCount()
    ]);

    // Calculate database size (this would be database-specific)
    const dbSize = await this.calculateDatabaseSize();
    
    // Calculate storage usage (this would be file system specific)
    const storageUsage = await this.calculateStorageUsage();

    const uptime = process.uptime();
    const uptimeString = this.formatUptime(uptime);

    return {
      databaseSize: dbSize,
      storageUsed: storageUsage,
      apiCallsToday: todayActivityCount,
      activeSessions: activeSessionCount,
      serverUptime: uptimeString
    };
  }

  async sendMaintenanceNotification(message: string, scheduledTime: Date, adminId: string): Promise<void> {
    const allUsers = await this.prisma.user.findMany({
      where: { isActive: true },
      select: { id: true }
    });

    const notifications = allUsers.map(user => ({
      userId: user.id,
      type: PrismaNotificationType.SYSTEM_ANNOUNCEMENT,
      priority: NotificationPriority.HIGH,
      title: 'Scheduled Maintenance',
      message,
      isRead: false,
                data: {
            source: 'admin_maintenance',
            adminId,
            scheduledTime: scheduledTime.toISOString()
          }
    }));

    await this.prisma.notification.createMany({
      data: notifications
    });

    // Log the maintenance notification
    await this.prisma.activityLog.create({
      data: {
        userId: adminId,
        action: 'MAINTENANCE_NOTIFICATION',
        description: `Sent maintenance notification for ${scheduledTime.toISOString()}`,
        entity: 'notification',
        metadata: {
          message,
          scheduledTime: scheduledTime.toISOString(),
          recipientCount: allUsers.length
        }
      }
    });
  }

  private mapNotificationType(frontendType: string): PrismaNotificationType {
    switch (frontendType) {
      case 'info':
      case 'success':
        return PrismaNotificationType.SYSTEM_ANNOUNCEMENT;
      case 'warning':
      case 'error':
        return PrismaNotificationType.SYSTEM_ANNOUNCEMENT;
      default:
        return PrismaNotificationType.SYSTEM_ANNOUNCEMENT;
    }
  }

  private mapNotificationPriority(frontendType: string): NotificationPriority {
    switch (frontendType) {
      case 'error':
        return NotificationPriority.URGENT;
      case 'warning':
        return NotificationPriority.HIGH;
      case 'success':
        return NotificationPriority.MEDIUM;
      case 'info':
      default:
        return NotificationPriority.LOW;
    }
  }

  private async getActiveSessionCount(): Promise<number> {
    // This would typically query your session store (Redis, database, etc.)
    // For now, return a mock count
    return 150;
  }

  private async getTodayActivityCount(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.activityLog.count({
      where: {
        createdAt: { gte: today }
      }
    });
  }

  private async calculateDatabaseSize(): Promise<string> {
    try {
      // This is PostgreSQL specific - adjust for your database
      const result = await this.prisma.$queryRaw<Array<{ size: string }>>`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size;
      `;
      return result[0]?.size || 'Unknown';
    } catch (error) {
      return 'Unknown';
    }
  }

  private async calculateStorageUsage(): Promise<string> {
    // This would calculate file storage usage
    // For now, return mock data
    return '2.4 GB';
  }

  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }
}
