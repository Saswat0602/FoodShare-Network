import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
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
  @ApiResponse({ status: 200, description: 'Platform overview retrieved successfully' })
  async getPlatformOverview(@Query('days') days?: number) {
    return this.analyticsService.getPlatformOverview(days);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user analytics' })
  @ApiResponse({ status: 200, description: 'User analytics retrieved successfully' })
  async getUserAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getUserAnalytics(days);
  }

  @Get('donations')
  @ApiOperation({ summary: 'Get donation analytics' })
  @ApiResponse({ status: 200, description: 'Donation analytics retrieved successfully' })
  async getDonationAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getDonationAnalytics(days);
  }

  @Get('claims')
  @ApiOperation({ summary: 'Get claim analytics' })
  @ApiResponse({ status: 200, description: 'Claim analytics retrieved successfully' })
  async getClaimAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getClaimAnalytics(days);
  }

  @Get('ratings')
  @ApiOperation({ summary: 'Get rating analytics' })
  @ApiResponse({ status: 200, description: 'Rating analytics retrieved successfully' })
  async getRatingAnalytics(@Query('days') days?: number) {
    return this.analyticsService.getRatingAnalytics(days);
  }

  @Get('geographic')
  @ApiOperation({ summary: 'Get geographic analytics' })
  @ApiResponse({ status: 200, description: 'Geographic analytics retrieved successfully' })
  async getGeographicAnalytics() {
    return this.analyticsService.getGeographicAnalytics();
  }

  @Get('performance')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics retrieved successfully' })
  async getPerformanceMetrics(@Query('days') days?: number) {
    return this.analyticsService.getPerformanceMetrics(days);
  }

  @Post('reports')
  @ApiOperation({ summary: 'Generate custom analytics report' })
  @ApiResponse({ status: 200, description: 'Report generated successfully' })
  async generateReport(
    @Body() body: { reportType: string; filters?: any },
  ) {
    return this.analyticsService.generateReport(body.reportType, body.filters);
  }
} 