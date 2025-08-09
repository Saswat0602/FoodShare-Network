import { Controller, Get, Put, Post, Body, Param, UseGuards, Request, Query, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminRoleGuard } from './guards/admin-role.guard';
import { AdminOnly } from './decorators/admin-only.decorator';
import { AdminAnalyticsService } from './services/analytics.service';
import { AdminReportsService } from './services/reports.service';
import { AdminNotificationsService } from './services/notifications.service';
import { AdminUserManagementService } from './services/user-management.service';
import { 
  DashboardStatsDto,
  UserManagementQueryDto,
  UpdateUserStatusDto,
  UserManagementResponseDto,
  AnalyticsQueryDto,
  UserAnalyticsDto,
  DonationAnalyticsDto,
  GeographicAnalyticsDto,
  ReportsQueryDto,
  UpdateReportStatusDto,
  ReportsManagementResponseDto,
  BroadcastNotificationDto,
  SystemStatsDto
} from './dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminRoleGuard)
@AdminOnly()
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly analyticsService: AdminAnalyticsService,
    private readonly reportsService: AdminReportsService,
    private readonly notificationsService: AdminNotificationsService,
    private readonly userManagementService: AdminUserManagementService,
  ) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved successfully', type: DashboardStatsDto })
  async getDashboardStats(): Promise<DashboardStatsDto> {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user management data' })
  @ApiResponse({ status: 200, description: 'User management data retrieved successfully', type: UserManagementResponseDto })
  async getUserManagement(@Query() query: UserManagementQueryDto): Promise<UserManagementResponseDto> {
    return this.userManagementService.getUsers(query);
  }

  @Put('users/:id/status')
  @ApiOperation({ summary: 'Update user status' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUserStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() updates: UpdateUserStatusDto,
  ) {
    return this.userManagementService.updateUserStatus(id, updates, req.user.id);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('id') id: string, @Request() req) {
    return this.userManagementService.deleteUser(id, req.user.id);
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get system settings' })
  @ApiResponse({ status: 200, description: 'System settings retrieved successfully' })
  async getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Put('settings/:key')
  @ApiOperation({ summary: 'Update system setting' })
  @ApiResponse({ status: 200, description: 'System setting updated successfully' })
  @ApiResponse({ status: 404, description: 'System setting not found' })
  async updateSystemSetting(
    @Param('key') key: string,
    @Request() req,
    @Body() body: { value: string },
  ) {
    return this.adminService.updateSystemSetting(key, body.value, req.user.id);
  }

  @Get('moderation')
  @ApiOperation({ summary: 'Get moderation queue' })
  @ApiResponse({ status: 200, description: 'Moderation queue retrieved successfully' })
  async getModerationQueue() {
    return this.adminService.getModerationQueue();
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get comprehensive analytics' })
  @ApiResponse({ status: 200, description: 'Analytics retrieved successfully' })
  async getAnalytics(@Query('days') days?: number) {
    return this.adminService.getAnalytics(days);
  }

  @Get('analytics/users')
  @ApiOperation({ summary: 'Get user analytics' })
  @ApiResponse({ status: 200, description: 'User analytics retrieved successfully', type: UserAnalyticsDto })
  async getUserAnalytics(@Query() query: AnalyticsQueryDto): Promise<UserAnalyticsDto> {
    return this.analyticsService.getUserAnalytics(query.period || '30d');
  }

  @Get('analytics/donations')
  @ApiOperation({ summary: 'Get donation analytics' })
  @ApiResponse({ status: 200, description: 'Donation analytics retrieved successfully', type: DonationAnalyticsDto })
  async getDonationAnalytics(@Query() query: AnalyticsQueryDto): Promise<DonationAnalyticsDto> {
    return this.analyticsService.getDonationAnalytics(query.period || '30d');
  }

  @Get('analytics/geographic')
  @ApiOperation({ summary: 'Get geographic analytics' })
  @ApiResponse({ status: 200, description: 'Geographic analytics retrieved successfully', type: GeographicAnalyticsDto })
  async getGeographicAnalytics(): Promise<GeographicAnalyticsDto> {
    return this.analyticsService.getGeographicAnalytics();
  }

  @Get('analytics/claims')
  @ApiOperation({ summary: 'Get claim analytics' })
  @ApiResponse({ status: 200, description: 'Claim analytics retrieved successfully' })
  async getClaimAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getClaimAnalytics(startDate);
  }

  @Get('analytics/reports')
  @ApiOperation({ summary: 'Get report analytics' })
  @ApiResponse({ status: 200, description: 'Report analytics retrieved successfully' })
  async getReportAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getReportAnalytics(startDate);
  }

  @Get('analytics/ratings')
  @ApiOperation({ summary: 'Get rating analytics' })
  @ApiResponse({ status: 200, description: 'Rating analytics retrieved successfully' })
  async getRatingAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getRatingAnalytics(startDate);
  }

  @Get('trends/users')
  @ApiOperation({ summary: 'Get user growth trends' })
  @ApiResponse({ status: 200, description: 'User growth trends retrieved successfully' })
  async getUserGrowthTrends(@Query('days') days?: number) {
    return this.adminService.getUserGrowthTrends(days);
  }

  @Get('trends/donations')
  @ApiOperation({ summary: 'Get donation trends' })
  @ApiResponse({ status: 200, description: 'Donation trends retrieved successfully' })
  async getDonationTrends(@Query('days') days?: number) {
    return this.adminService.getDonationTrends(days);
  }

  @Get('health')
  @ApiOperation({ summary: 'Get system health status' })
  @ApiResponse({ status: 200, description: 'System health status retrieved successfully' })
  async getSystemHealth() {
    return this.adminService.getSystemHealth();
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get reports management data' })
  @ApiResponse({ status: 200, description: 'Reports retrieved successfully', type: ReportsManagementResponseDto })
  async getReports(@Query() query: ReportsQueryDto): Promise<ReportsManagementResponseDto> {
    return this.reportsService.getReports(query);
  }

  @Put('reports/:id')
  @ApiOperation({ summary: 'Update report status' })
  @ApiResponse({ status: 200, description: 'Report status updated successfully' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async updateReportStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateReportStatusDto,
    @Request() req,
  ) {
    return this.reportsService.updateReportStatus(id, updateDto, req.user.id);
  }

  @Post('notifications/broadcast')
  @ApiOperation({ summary: 'Broadcast system notification' })
  @ApiResponse({ status: 200, description: 'Notification broadcasted successfully' })
  async broadcastNotification(
    @Body() broadcastDto: BroadcastNotificationDto,
    @Request() req,
  ) {
    return this.notificationsService.broadcastNotification(broadcastDto, req.user.id);
  }

  @Get('system/stats')
  @ApiOperation({ summary: 'Get system statistics' })
  @ApiResponse({ status: 200, description: 'System statistics retrieved successfully', type: SystemStatsDto })
  async getSystemStats(): Promise<SystemStatsDto> {
    return this.notificationsService.getSystemStats();
  }

  @Get('export/users')
  @ApiOperation({ summary: 'Export users data' })
  @ApiResponse({ status: 200, description: 'Users data exported successfully' })
  async exportUsers(@Query('format') format: 'csv' | 'excel' = 'csv') {
    return this.adminService.exportData('users', format === 'excel' ? 'json' : 'csv');
  }

  @Get('export/donations')
  @ApiOperation({ summary: 'Export donations data' })
  @ApiResponse({ status: 200, description: 'Donations data exported successfully' })
  async exportDonations(
    @Query('format') format: 'csv' | 'excel' = 'csv',
    @Query('period') period?: string,
  ) {
    return this.adminService.exportData('donations', format === 'excel' ? 'json' : 'csv');
  }
} 