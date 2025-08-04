import { Controller, Get, Put, Post, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole, UserType, VerificationStatus } from '@prisma/client';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved successfully' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user management data' })
  @ApiResponse({ status: 200, description: 'User management data retrieved successfully' })
  async getUserManagement(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('role') role?: UserRole,
    @Query('userType') userType?: UserType,
    @Query('isActive') isActive?: boolean,
    @Query('isVerified') isVerified?: boolean,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUserManagement({
      page,
      limit,
      role,
      userType,
      isActive,
      isVerified,
      search,
    });
  }

  @Put('users/:id/status')
  @ApiOperation({ summary: 'Update user status' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUserStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() updates: {
      isActive?: boolean;
      isVerified?: boolean;
      verificationStatus?: VerificationStatus;
      role?: UserRole;
    },
  ) {
    return this.adminService.updateUserStatus(id, req.user.id, updates);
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
  @ApiResponse({ status: 200, description: 'User analytics retrieved successfully' })
  async getUserAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getUserAnalytics(startDate);
  }

  @Get('analytics/donations')
  @ApiOperation({ summary: 'Get donation analytics' })
  @ApiResponse({ status: 200, description: 'Donation analytics retrieved successfully' })
  async getDonationAnalytics(@Query('days') days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));
    return this.adminService.getDonationAnalytics(startDate);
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

  @Get('export/:entityType')
  @ApiOperation({ summary: 'Export data' })
  @ApiResponse({ status: 200, description: 'Data exported successfully' })
  async exportData(
    @Param('entityType') entityType: string,
    @Query('format') format: 'csv' | 'json' = 'json',
  ) {
    return this.adminService.exportData(entityType, format);
  }
} 