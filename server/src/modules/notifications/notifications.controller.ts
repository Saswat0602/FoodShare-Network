import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationType } from '@prisma/client';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  async getUserNotifications(
    @Request() req: AuthenticatedRequest,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('unreadOnly') unreadOnly?: boolean,
    @Query('type') type?: NotificationType,
  ) {
    return this.notificationsService.getUserNotifications(req.user.id, {
      page,
      limit,
      unreadOnly,
      type,
    });
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get notification settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getNotificationSettings(@Request() req: AuthenticatedRequest) {
    return this.notificationsService.getNotificationSettings(req.user.id);
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update notification settings' })
  @ApiResponse({ status: 200, description: 'Settings updated successfully' })
  async updateNotificationSettings(
    @Request() req: AuthenticatedRequest,
    @Body() settings: any,
  ) {
    return this.notificationsService.updateNotificationSettings(
      req.user.id,
      settings,
    );
  }

  @Put(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  async markAsRead(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.notificationsService.markAsRead(id, req.user.id);
  }

  @Put('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllAsRead(@Request() req: AuthenticatedRequest) {
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  @Post('push-token')
  @ApiOperation({ summary: 'Add push notification token' })
  @ApiResponse({ status: 200, description: 'Push token added successfully' })
  async addPushToken(
    @Request() req: AuthenticatedRequest,
    @Body() body: { token: string },
  ) {
    return this.notificationsService.addPushToken(req.user.id, body.token);
  }

  @Post('push-token/remove')
  @ApiOperation({ summary: 'Remove push notification token' })
  @ApiResponse({ status: 200, description: 'Push token removed successfully' })
  async removePushToken(
    @Request() req: AuthenticatedRequest,
    @Body() body: { token: string },
  ) {
    return this.notificationsService.removePushToken(req.user.id, body.token);
  }
}
