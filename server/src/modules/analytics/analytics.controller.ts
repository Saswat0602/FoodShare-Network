import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Query,
  Param,
  Request,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get platform overview analytics' })
  @ApiResponse({
    status: 200,
    description: 'Platform overview retrieved successfully',
  })
  async getPlatformOverview(@Query('days') days?: number) {
    return this.analyticsService.getPlatformOverview(days);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user analytics' })
  @ApiResponse({
    status: 200,
    description: 'User analytics retrieved successfully',
  })
  async getUserAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getUserAnalytics(days);
  }

  @Get('donations')
  @ApiOperation({ summary: 'Get donation analytics' })
  @ApiResponse({
    status: 200,
    description: 'Donation analytics retrieved successfully',
  })
  async getDonationAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getDonationAnalytics(days);
  }

  @Get('claims')
  @ApiOperation({ summary: 'Get claim analytics' })
  @ApiResponse({
    status: 200,
    description: 'Claim analytics retrieved successfully',
  })
  async getClaimAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getClaimAnalytics(days);
  }

  @Get('ratings')
  @ApiOperation({ summary: 'Get rating analytics' })
  @ApiResponse({
    status: 200,
    description: 'Rating analytics retrieved successfully',
  })
  async getRatingAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getRatingAnalytics(days);
  }

  @Get('geographic')
  @ApiOperation({ summary: 'Get geographic analytics' })
  @ApiResponse({
    status: 200,
    description: 'Geographic analytics retrieved successfully',
  })
  async getGeographicAnalytics() {
    return this.analyticsService.getGeographicAnalytics();
  }

  @Get('performance')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({
    status: 200,
    description: 'Performance metrics retrieved successfully',
  })
  async getPerformanceMetrics(@Query('days') days?: number) {
    return this.analyticsService.getPerformanceMetrics(days);
  }

  @Post('reports')
  @ApiOperation({ summary: 'Generate custom analytics report' })
  @ApiResponse({ status: 200, description: 'Report generated successfully' })
  async generateReport(@Body() body: { reportType: string; filters?: any }) {
    return this.analyticsService.generateReport(body.reportType, body.filters);
  }

  // Personal Analytics
  @Get('personal')
  @ApiOperation({ summary: 'Get personal analytics overview' })
  @ApiResponse({
    status: 200,
    description: 'Personal analytics retrieved successfully',
  })
  async getPersonalAnalytics(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalAnalytics(req.user.id);
  }

  @Get('personal/impact')
  @ApiOperation({ summary: 'Get personal impact analytics' })
  @ApiResponse({
    status: 200,
    description: 'Personal impact analytics retrieved successfully',
  })
  async getPersonalImpact(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalImpact(req.user.id);
  }

  @Get('personal/trends')
  @ApiOperation({ summary: 'Get personal trends analytics' })
  @ApiResponse({
    status: 200,
    description: 'Personal trends analytics retrieved successfully',
  })
  async getPersonalTrends(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalTrends(req.user.id);
  }

  @Get('personal/achievements')
  @ApiOperation({ summary: 'Get personal achievements analytics' })
  @ApiResponse({
    status: 200,
    description: 'Personal achievements analytics retrieved successfully',
  })
  async getPersonalAchievements(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalAchievements(req.user.id);
  }

  @Get('personal/stats')
  @ApiOperation({ summary: 'Get personal statistics' })
  @ApiResponse({
    status: 200,
    description: 'Personal statistics retrieved successfully',
  })
  async getPersonalStats(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalStats(req.user.id);
  }

  @Get('personal/activity-history')
  @ApiOperation({ summary: 'Get personal activity history' })
  @ApiResponse({
    status: 200,
    description: 'Personal activity history retrieved successfully',
  })
  async getPersonalActivityHistory(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalActivityHistory(req.user.id);
  }

  @Get('personal/monthly-reports')
  @ApiOperation({ summary: 'Get personal monthly reports' })
  @ApiResponse({
    status: 200,
    description: 'Personal monthly reports retrieved successfully',
  })
  async getPersonalMonthlyReports(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getPersonalMonthlyReports(req.user.id);
  }

  // Community Analytics
  @Get('community')
  @ApiOperation({ summary: 'Get community analytics overview' })
  @ApiResponse({
    status: 200,
    description: 'Community analytics retrieved successfully',
  })
  async getCommunityAnalytics() {
    return this.analyticsService.getCommunityAnalytics();
  }

  @Get('community/overview')
  @ApiOperation({ summary: 'Get community overview analytics' })
  @ApiResponse({
    status: 200,
    description: 'Community overview analytics retrieved successfully',
  })
  async getCommunityOverview() {
    return this.analyticsService.getCommunityOverview();
  }

  @Get('community/trends')
  @ApiOperation({ summary: 'Get community trends analytics' })
  @ApiResponse({
    status: 200,
    description: 'Community trends analytics retrieved successfully',
  })
  async getCommunityTrends() {
    return this.analyticsService.getCommunityTrends();
  }

  @Get('community/top-contributors')
  @ApiOperation({ summary: 'Get top contributors analytics' })
  @ApiResponse({
    status: 200,
    description: 'Top contributors analytics retrieved successfully',
  })
  async getTopContributors() {
    return this.analyticsService.getTopContributors();
  }

  @Get('community/events')
  @ApiOperation({ summary: 'Get community events analytics' })
  @ApiResponse({
    status: 200,
    description: 'Community events analytics retrieved successfully',
  })
  async getCommunityEvents() {
    return this.analyticsService.getCommunityEvents();
  }

  // Reports
  @Get('reports/history')
  @ApiOperation({ summary: 'Get report history' })
  @ApiResponse({
    status: 200,
    description: 'Report history retrieved successfully',
  })
  async getReportHistory(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getReportHistory(req.user.id);
  }

  @Get('reports/download/:reportId')
  @ApiOperation({ summary: 'Download analytics report' })
  @ApiResponse({
    status: 200,
    description: 'Analytics report downloaded successfully',
  })
  async downloadReport(
    @Param('reportId') reportId: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.analyticsService.downloadReport(req.user.id, reportId);
  }

  // Real-time Analytics
  @Get('real-time')
  @ApiOperation({ summary: 'Get real-time analytics' })
  @ApiResponse({
    status: 200,
    description: 'Real-time analytics retrieved successfully',
  })
  async getRealTimeAnalytics() {
    return this.analyticsService.getRealTimeAnalytics();
  }

  @Get('live-activity')
  @ApiOperation({ summary: 'Get live activity analytics' })
  @ApiResponse({
    status: 200,
    description: 'Live activity analytics retrieved successfully',
  })
  async getLiveActivity() {
    return this.analyticsService.getLiveActivity();
  }

  // Settings
  @Get('settings')
  @ApiOperation({ summary: 'Get analytics settings' })
  @ApiResponse({
    status: 200,
    description: 'Analytics settings retrieved successfully',
  })
  async getAnalyticsSettings(@Request() req: AuthenticatedRequest) {
    return this.analyticsService.getAnalyticsSettings(req.user.id);
  }

  @Post('settings')
  @ApiOperation({ summary: 'Update analytics settings' })
  @ApiResponse({
    status: 200,
    description: 'Analytics settings updated successfully',
  })
  async updateAnalyticsSettings(
    @Body() settings: any,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.analyticsService.updateAnalyticsSettings(req.user.id, settings);
  }

  // Export
  @Post('export')
  @ApiOperation({ summary: 'Export analytics data' })
  @ApiResponse({
    status: 200,
    description: 'Analytics data exported successfully',
  })
  async exportAnalytics(
    @Body() exportOptions: any,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.analyticsService.exportAnalytics(req.user.id, exportOptions);
  }
}
