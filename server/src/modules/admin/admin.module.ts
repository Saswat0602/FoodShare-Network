import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminAnalyticsService } from './services/analytics.service';
import { AdminReportsService } from './services/reports.service';
import { AdminNotificationsService } from './services/notifications.service';
import { AdminUserManagementService } from './services/user-management.service';
import { EnhancedAdminAnalyticsService } from './services/enhanced-analytics.service';
import { AdminManagementService } from './services/admin-management.service';
import { AdminRoleGuard } from './guards/admin-role.guard';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [AdminController],
  providers: [
    AdminService,
    AdminAnalyticsService,
    AdminReportsService,
    AdminNotificationsService,
    AdminUserManagementService,
    EnhancedAdminAnalyticsService,
    AdminManagementService,
    AdminRoleGuard,
    AdminJwtGuard,
  ],
  exports: [
    AdminService,
    AdminAnalyticsService,
    AdminReportsService,
    AdminNotificationsService,
    AdminUserManagementService,
    EnhancedAdminAnalyticsService,
    AdminManagementService,
  ],
})
export class AdminModule {}
