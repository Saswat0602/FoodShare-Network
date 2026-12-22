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
import { AuthenticatedRequest } from '../../shared/types/request.types';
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
  ) { }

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
    @Request() req: AuthenticatedRequest,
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
  async deleteUser(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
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

  @Put('settings')
  @ApiOperation({ summary: 'Update multiple system settings' })
  @ApiResponse({
    status: 200,
    description: 'System settings updated successfully',
  })
  async updateSystemSettings(
    @Request() req: AuthenticatedRequest,
    @Body() body: { settings: Array<{ key: string; value: string }> },
  ) {
    return this.adminService.updateSystemSettings(body.settings, req.user.id);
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
    @Request() req: AuthenticatedRequest,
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

  // ===== PERSONAL ANALYTICS =====

  @Get('analytics/personal')
  @ApiOperation({ summary: 'Get personal analytics overview' })
  @ApiResponse({
    status: 200,
    description: 'Personal analytics retrieved successfully',
  })
  async getPersonalAnalytics(@Query('userId') userId?: string) {
    return this.analyticsService.getPersonalAnalytics(userId);
  }

  @Get('analytics/personal/impact')
  @ApiOperation({ summary: 'Get personal impact metrics' })
  @ApiResponse({
    status: 200,
    description: 'Personal impact metrics retrieved successfully',
  })
  async getPersonalImpact(@Query('userId') userId?: string) {
    return this.analyticsService.getPersonalImpact(userId);
  }

  @Get('analytics/personal/trends')
  @ApiOperation({ summary: 'Get personal trends data' })
  @ApiResponse({
    status: 200,
    description: 'Personal trends retrieved successfully',
  })
  async getPersonalTrends(
    @Query('userId') userId?: string,
    @Query('days') days?: number,
  ) {
    return this.analyticsService.getPersonalTrends(userId, days);
  }

  @Get('analytics/personal/achievements')
  @ApiOperation({ summary: 'Get personal achievements' })
  @ApiResponse({
    status: 200,
    description: 'Personal achievements retrieved successfully',
  })
  async getPersonalAchievements(@Query('userId') userId?: string) {
    return this.analyticsService.getPersonalAchievements(userId);
  }

  @Get('analytics/personal/stats')
  @ApiOperation({ summary: 'Get personal statistics' })
  @ApiResponse({
    status: 200,
    description: 'Personal statistics retrieved successfully',
  })
  async getPersonalStats(@Query('userId') userId?: string) {
    return this.analyticsService.getPersonalStats(userId);
  }

  @Get('analytics/personal/activity-history')
  @ApiOperation({ summary: 'Get personal activity history' })
  @ApiResponse({
    status: 200,
    description: 'Personal activity history retrieved successfully',
  })
  async getPersonalActivityHistory(
    @Query('userId') userId?: string,
    @Query('days') days?: number,
  ) {
    return this.analyticsService.getPersonalActivityHistory(userId, days);
  }

  @Get('analytics/personal/monthly-reports')
  @ApiOperation({ summary: 'Get personal monthly reports' })
  @ApiResponse({
    status: 200,
    description: 'Personal monthly reports retrieved successfully',
  })
  async getPersonalMonthlyReports(@Query('userId') userId?: string) {
    return this.analyticsService.getPersonalMonthlyReports(userId);
  }

  // ===== COMMUNITY ANALYTICS =====

  @Get('analytics/community')
  @ApiOperation({ summary: 'Get community analytics overview' })
  @ApiResponse({
    status: 200,
    description: 'Community analytics retrieved successfully',
  })
  async getCommunityAnalytics() {
    return this.analyticsService.getCommunityAnalytics();
  }

  @Get('analytics/community/overview')
  @ApiOperation({ summary: 'Get community overview' })
  @ApiResponse({
    status: 200,
    description: 'Community overview retrieved successfully',
  })
  async getCommunityOverview() {
    return this.analyticsService.getCommunityOverview();
  }

  @Get('analytics/community/trends')
  @ApiOperation({ summary: 'Get community trends' })
  @ApiResponse({
    status: 200,
    description: 'Community trends retrieved successfully',
  })
  async getCommunityTrends(@Query('days') days?: number) {
    return this.analyticsService.getCommunityTrends(days);
  }

  @Get('analytics/community/top-contributors')
  @ApiOperation({ summary: 'Get top contributors' })
  @ApiResponse({
    status: 200,
    description: 'Top contributors retrieved successfully',
  })
  async getTopContributors(@Query('limit') limit?: number) {
    return this.analyticsService.getTopContributors(limit);
  }

  @Get('analytics/community/events')
  @ApiOperation({ summary: 'Get community events' })
  @ApiResponse({
    status: 200,
    description: 'Community events retrieved successfully',
  })
  async getCommunityEvents(@Query('days') days?: number) {
    return this.analyticsService.getCommunityEvents(days);
  }

  // ===== PERFORMANCE ANALYTICS =====

  @Get('analytics/performance')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({
    status: 200,
    description: 'Performance metrics retrieved successfully',
  })
  async getPerformanceAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getPerformanceAnalytics(days);
  }

  @Get('analytics/realtime')
  @ApiOperation({ summary: 'Get real-time analytics' })
  @ApiResponse({
    status: 200,
    description: 'Real-time analytics retrieved successfully',
  })
  async getRealtimeAnalytics() {
    return this.analyticsService.getRealtimeAnalytics();
  }

  // ===== ANALYTICS SETTINGS & EXPORT =====

  @Get('analytics/settings')
  @ApiOperation({ summary: 'Get analytics settings' })
  @ApiResponse({
    status: 200,
    description: 'Analytics settings retrieved successfully',
  })
  async getAnalyticsSettings() {
    return this.analyticsService.getAnalyticsSettings();
  }

  @Post('analytics/settings')
  @ApiOperation({ summary: 'Update analytics settings' })
  @ApiResponse({
    status: 200,
    description: 'Analytics settings updated successfully',
  })
  async updateAnalyticsSettings(@Body() settings: any) {
    return this.analyticsService.updateAnalyticsSettings(settings);
  }

  @Post('analytics/export')
  @ApiOperation({ summary: 'Export analytics data' })
  @ApiResponse({
    status: 200,
    description: 'Analytics data exported successfully',
  })
  async exportAnalyticsData(@Body() exportOptions: any) {
    return this.analyticsService.exportAnalyticsData(exportOptions);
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

  @Get('trends/claims')
  @ApiOperation({ summary: 'Get claim trends' })
  @ApiResponse({
    status: 200,
    description: 'Claim trends retrieved successfully',
  })
  async getClaimTrends(@Query('days') days?: number) {
    return this.adminService.getClaimTrends(days);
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
    @Request() req: AuthenticatedRequest,
  ) {
    return this.reportsService.updateReportStatus(id, updateDto, req.user.id);
  }

  @Get('reports/history')
  @ApiOperation({ summary: 'Get reports history' })
  @ApiResponse({
    status: 200,
    description: 'Reports history retrieved successfully',
  })
  async getReportsHistory(@Query('days') days?: number) {
    return this.reportsService.getReportsHistory(days);
  }

  @Get('reports/stats')
  @ApiOperation({ summary: 'Get report statistics' })
  @ApiResponse({
    status: 200,
    description: 'Report statistics retrieved successfully',
  })
  async getReportStats(@Query('days') days?: number) {
    return this.reportsService.getReportStats(days);
  }

  @Get('reports/trends')
  @ApiOperation({ summary: 'Get report trends' })
  @ApiResponse({
    status: 200,
    description: 'Report trends retrieved successfully',
  })
  async getReportTrends(@Query('days') days?: number) {
    return this.reportsService.getReportTrends(days);
  }

  @Get('reports/download/:reportId')
  @ApiOperation({ summary: 'Download report' })
  @ApiResponse({
    status: 200,
    description: 'Report downloaded successfully',
  })
  async downloadReport(@Param('reportId') reportId: string) {
    return this.reportsService.downloadReport(reportId);
  }

  @Post('notifications/broadcast')
  @ApiOperation({ summary: 'Broadcast system notification' })
  @ApiResponse({
    status: 200,
    description: 'Notification broadcasted successfully',
  })
  async broadcastNotification(
    @Body() broadcastDto: BroadcastNotificationDto,
    @Request() req: AuthenticatedRequest,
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
  async exportDonations(@Query('format') format: 'csv' | 'excel' = 'csv') {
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
    @Request() req: AuthenticatedRequest,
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
    @Request() req: AuthenticatedRequest,
  ) {
    return this.managementService.deleteClaim(id, req.user.id, body.reason);
  }

  // ===== RATINGS MANAGEMENT =====

  @Get('ratings/statistics')
  @ApiOperation({ summary: 'Get comprehensive rating statistics' })
  @ApiResponse({
    status: 200,
    description: 'Rating statistics retrieved successfully',
  })
  async getRatingStatistics() {
    return this.managementService.getRatingStatistics();
  }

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
    @Request() req: AuthenticatedRequest,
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
    @Request() req: AuthenticatedRequest,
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
    @Request() req: AuthenticatedRequest,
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
    @Request() req: AuthenticatedRequest,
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
  async performBulkAction(
    @Body() bulkAction: BulkActionDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.managementService.performBulkAction(bulkAction, req.user.id);
  }

  @Post('users/bulk')
  @ApiOperation({ summary: 'Perform bulk user operations' })
  @ApiResponse({
    status: 200,
    description: 'Bulk user operations completed successfully',
  })
  async bulkUserOperations(
    @Body() bulkAction: BulkActionDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.managementService.performBulkAction(bulkAction, req.user.id);
  }

  @Post('users')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid user data' })
  async createUser(
    @Body() createUserDto: any,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.userManagementService.createUser(createUserDto, req.user.id);
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserById(@Param('id') id: string) {
    return this.userManagementService.getUserById(id);
  }

  @Put('users/:id')
  @ApiOperation({ summary: 'Update user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: any,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.userManagementService.updateUser(
      id,
      updateUserDto,
      req.user.id,
    );
  }
}
