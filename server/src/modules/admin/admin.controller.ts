import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
import { AdminOnly } from './decorators/admin-only.decorator';
import { AdminAnalyticsService } from './services/analytics.service';
import { AdminReportsService } from './services/reports.service';
import { AdminNotificationsService } from './services/notifications.service';
import { AdminUserManagementService } from './services/user-management.service';
import { EnhancedAdminAnalyticsService } from './services/enhanced-analytics.service';
import { AdminManagementService } from './services/admin-management.service';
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
  SystemStatsDto,
} from './dto';
import {
  AdvancedAnalyticsQueryDto,
  AdvancedDashboardDto,
} from './dto/advanced-analytics.dto';
import {
  AdminDonationQueryDto,
  AdminClaimQueryDto,
  AdminRatingQueryDto,
  SoftDeleteUserDto,
  RecoverUserDto,
  BulkActionDto,
  AdminStatsOverviewDto,
} from './dto/admin-management.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(AdminJwtGuard)
@AdminOnly()
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly analyticsService: AdminAnalyticsService,
    private readonly reportsService: AdminReportsService,
    private readonly notificationsService: AdminNotificationsService,
    private readonly userManagementService: AdminUserManagementService,
    private readonly enhancedAnalyticsService: EnhancedAdminAnalyticsService,
    private readonly managementService: AdminManagementService,
  ) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard statistics retrieved successfully',
    type: DashboardStatsDto,
  })
  async getDashboardStats(): Promise<DashboardStatsDto> {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user management data' })
  @ApiResponse({
    status: 200,
    description: 'User management data retrieved successfully',
    type: UserManagementResponseDto,
  })
  async getUserManagement(
    @Query() query: UserManagementQueryDto,
  ): Promise<UserManagementResponseDto> {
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
    return this.userManagementService.updateUserStatus(
      id,
      updates,
      req.user.id,
    );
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
  @ApiResponse({
    status: 200,
    description: 'System settings retrieved successfully',
  })
  async getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Put('settings/:key')
  @ApiOperation({ summary: 'Update system setting' })
  @ApiResponse({
    status: 200,
    description: 'System setting updated successfully',
  })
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
  @ApiResponse({
    status: 200,
    description: 'Moderation queue retrieved successfully',
  })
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
  @ApiResponse({
    status: 200,
    description: 'User analytics retrieved successfully',
    type: UserAnalyticsDto,
  })
  async getUserAnalytics(
    @Query() query: AnalyticsQueryDto,
  ): Promise<UserAnalyticsDto> {
    return this.analyticsService.getUserAnalytics(query.period || '30d');
  }

  @Get('analytics/donations')
  @ApiOperation({ summary: 'Get donation analytics' })
  @ApiResponse({
    status: 200,
    description: 'Donation analytics retrieved successfully',
    type: DonationAnalyticsDto,
  })
  async getDonationAnalytics(
    @Query() query: AnalyticsQueryDto,
  ): Promise<DonationAnalyticsDto> {
    return this.analyticsService.getDonationAnalytics(query.period || '30d');
  }

  @Get('analytics/geographic')
  @ApiOperation({ summary: 'Get geographic analytics' })
  @ApiResponse({
    status: 200,
    description: 'Geographic analytics retrieved successfully',
    type: GeographicAnalyticsDto,
  })
  async getGeographicAnalytics(): Promise<GeographicAnalyticsDto> {
    return this.analyticsService.getGeographicAnalytics();
  }

  @Get('analytics/claims')
  @ApiOperation({ summary: 'Get claim analytics' })
  @ApiResponse({
    status: 200,
    description: 'Claim analytics retrieved successfully',
  })
  async getClaimAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getClaimAnalytics(startDate);
  }

  @Get('analytics/reports')
  @ApiOperation({ summary: 'Get report analytics' })
  @ApiResponse({
    status: 200,
    description: 'Report analytics retrieved successfully',
  })
  async getReportAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getReportAnalytics(startDate);
  }

  @Get('analytics/ratings')
  @ApiOperation({ summary: 'Get rating analytics' })
  @ApiResponse({
    status: 200,
    description: 'Rating analytics retrieved successfully',
  })
  async getRatingAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getRatingAnalytics(startDate);
  }

  @Get('trends/users')
  @ApiOperation({ summary: 'Get user growth trends' })
  @ApiResponse({
    status: 200,
    description: 'User growth trends retrieved successfully',
  })
  async getUserGrowthTrends(@Query('days') days?: number) {
    return this.adminService.getUserGrowthTrends(days);
  }

  @Get('trends/donations')
  @ApiOperation({ summary: 'Get donation trends' })
  @ApiResponse({
    status: 200,
    description: 'Donation trends retrieved successfully',
  })
  async getDonationTrends(@Query('days') days?: number) {
    return this.adminService.getDonationTrends(days);
  }

  @Get('health')
  @ApiOperation({ summary: 'Get system health status' })
  @ApiResponse({
    status: 200,
    description: 'System health status retrieved successfully',
  })
  async getSystemHealth() {
    return this.adminService.getSystemHealth();
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get reports management data' })
  @ApiResponse({
    status: 200,
    description: 'Reports retrieved successfully',
    type: ReportsManagementResponseDto,
  })
  async getReports(
    @Query() query: ReportsQueryDto,
  ): Promise<ReportsManagementResponseDto> {
    return this.reportsService.getReports(query);
  }

  @Put('reports/:id')
  @ApiOperation({ summary: 'Update report status' })
  @ApiResponse({
    status: 200,
    description: 'Report status updated successfully',
  })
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
  @ApiResponse({
    status: 200,
    description: 'Notification broadcasted successfully',
  })
  async broadcastNotification(
    @Body() broadcastDto: BroadcastNotificationDto,
    @Request() req,
  ) {
    return this.notificationsService.broadcastNotification(
      broadcastDto,
      req.user.id,
    );
  }

  @Get('system/stats')
  @ApiOperation({ summary: 'Get system statistics' })
  @ApiResponse({
    status: 200,
    description: 'System statistics retrieved successfully',
    type: SystemStatsDto,
  })
  async getSystemStats(): Promise<SystemStatsDto> {
    return this.notificationsService.getSystemStats();
  }

  @Get('export/users')
  @ApiOperation({ summary: 'Export users data' })
  @ApiResponse({ status: 200, description: 'Users data exported successfully' })
  async exportUsers(@Query('format') format: 'csv' | 'excel' = 'csv') {
    return this.adminService.exportData(
      'users',
      format === 'excel' ? 'json' : 'csv',
    );
  }

  @Get('export/donations')
  @ApiOperation({ summary: 'Export donations data' })
  @ApiResponse({
    status: 200,
    description: 'Donations data exported successfully',
  })
  async exportDonations(
    @Query('format') format: 'csv' | 'excel' = 'csv',
    @Query('period') period?: string,
  ) {
    return this.adminService.exportData(
      'donations',
      format === 'excel' ? 'json' : 'csv',
    );
  }

  // ===== ENHANCED ANALYTICS =====

  @Get('dashboard/advanced')
  @ApiOperation({
    summary: 'Get advanced dashboard with comprehensive analytics',
  })
  @ApiResponse({
    status: 200,
    description: 'Advanced dashboard retrieved successfully',
    type: AdvancedDashboardDto,
  })
  async getAdvancedDashboard(
    @Query() query: AdvancedAnalyticsQueryDto,
  ): Promise<AdvancedDashboardDto> {
    return this.enhancedAnalyticsService.getAdvancedDashboard(query);
  }

  @Get('stats/overview')
  @ApiOperation({ summary: 'Get comprehensive platform statistics overview' })
  @ApiResponse({
    status: 200,
    description: 'Stats overview retrieved successfully',
    type: AdminStatsOverviewDto,
  })
  async getStatsOverview(): Promise<AdminStatsOverviewDto> {
    return this.managementService.getStatsOverview();
  }

  // ===== DONATIONS MANAGEMENT =====

  @Get('donations')
  @ApiOperation({ summary: 'Get all donations with admin filters' })
  @ApiResponse({ status: 200, description: 'Donations retrieved successfully' })
  async getAllDonations(@Query() query: AdminDonationQueryDto) {
    return this.managementService.getDonations(query);
  }

  @Delete('donations/:id')
  @ApiOperation({ summary: 'Delete a donation' })
  @ApiResponse({ status: 200, description: 'Donation deleted successfully' })
  @ApiResponse({ status: 404, description: 'Donation not found' })
  async deleteDonation(
    @Param('id') id: string,
    @Body() body: { reason: string },
    @Request() req,
  ) {
    return this.managementService.deleteDonation(id, req.user.id, body.reason);
  }

  // ===== CLAIMS MANAGEMENT =====

  @Get('claims')
  @ApiOperation({ summary: 'Get all claims with admin filters' })
  @ApiResponse({ status: 200, description: 'Claims retrieved successfully' })
  async getAllClaims(@Query() query: AdminClaimQueryDto) {
    return this.managementService.getClaims(query);
  }

  @Delete('claims/:id')
  @ApiOperation({ summary: 'Delete a claim' })
  @ApiResponse({ status: 200, description: 'Claim deleted successfully' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  async deleteClaim(
    @Param('id') id: string,
    @Body() body: { reason: string },
    @Request() req,
  ) {
    return this.managementService.deleteClaim(id, req.user.id, body.reason);
  }

  // ===== RATINGS MANAGEMENT =====

  @Get('ratings')
  @ApiOperation({ summary: 'Get all ratings with admin filters' })
  @ApiResponse({ status: 200, description: 'Ratings retrieved successfully' })
  async getAllRatings(@Query() query: AdminRatingQueryDto) {
    return this.managementService.getRatings(query);
  }

  @Delete('ratings/:id')
  @ApiOperation({ summary: 'Delete a rating' })
  @ApiResponse({ status: 200, description: 'Rating deleted successfully' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async deleteRating(
    @Param('id') id: string,
    @Body() body: { reason: string },
    @Request() req,
  ) {
    return this.managementService.deleteRating(id, req.user.id, body.reason);
  }

  @Put('ratings/:id/flag')
  @ApiOperation({ summary: 'Flag a rating as inappropriate' })
  @ApiResponse({ status: 200, description: 'Rating flagged successfully' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async flagRating(
    @Param('id') id: string,
    @Body() body: { flagReason: string },
    @Request() req,
  ) {
    return this.managementService.flagRating(id, req.user.id, body.flagReason);
  }

  // ===== USER SOFT DELETE & RECOVERY =====

  @Delete('users/:id/soft')
  @ApiOperation({ summary: 'Soft delete a user' })
  @ApiResponse({ status: 200, description: 'User soft deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async softDeleteUser(
    @Param('id') id: string,
    @Body() deleteDto: SoftDeleteUserDto,
    @Request() req,
  ) {
    return this.managementService.softDeleteUser(id, req.user.id, deleteDto);
  }

  @Put('users/:id/recover')
  @ApiOperation({ summary: 'Recover a soft-deleted user' })
  @ApiResponse({ status: 200, description: 'User recovered successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async recoverUser(
    @Param('id') id: string,
    @Body() recoverDto: RecoverUserDto,
    @Request() req,
  ) {
    return this.managementService.recoverUser(id, req.user.id, recoverDto);
  }

  @Get('users/deleted')
  @ApiOperation({ summary: 'Get all soft-deleted users' })
  @ApiResponse({
    status: 200,
    description: 'Deleted users retrieved successfully',
  })
  async getDeletedUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.managementService.getDeletedUsers(page, limit);
  }

  // ===== BULK ACTIONS =====

  @Post('bulk-action')
  @ApiOperation({ summary: 'Perform bulk actions on multiple users' })
  @ApiResponse({
    status: 200,
    description: 'Bulk action completed successfully',
  })
  async performBulkAction(@Body() bulkAction: BulkActionDto, @Request() req) {
    return this.managementService.performBulkAction(bulkAction, req.user.id);
  }
}
