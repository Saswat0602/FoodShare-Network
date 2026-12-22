import {
  Controller,
  Post,
  Get,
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
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportType, ReportStatus } from '@prisma/client';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new report' })
  @ApiResponse({ status: 201, description: 'Report created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createReport(
    @Request() req: AuthenticatedRequest,
    @Body() createReportDto: CreateReportDto,
  ) {
    return this.reportsService.createReport(req.user.id, createReportDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get reports (admin only)' })
  @ApiResponse({ status: 200, description: 'Reports retrieved successfully' })
  async getReports(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ReportStatus,
    @Query('type') type?: ReportType,
    @Query('reporterId') reporterId?: string,
    @Query('reportedUserId') reportedUserId?: string,
  ) {
    return this.reportsService.getReports({
      page,
      limit,
      status,
      type,
      reporterId,
      reportedUserId,
    });
  }

  @Get('my-reports')
  @ApiOperation({ summary: 'Get user reports' })
  @ApiResponse({
    status: 200,
    description: 'User reports retrieved successfully',
  })
  async getUserReports(
    @Request() req: AuthenticatedRequest,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ReportStatus,
    @Query('type') type?: ReportType,
  ) {
    return this.reportsService.getUserReports(req.user.id, {
      page,
      limit,
      status,
      type,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get report statistics (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Report statistics retrieved successfully',
  })
  async getReportStats() {
    return this.reportsService.getReportStats();
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get report trends (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Report trends retrieved successfully',
  })
  async getReportTrends(@Query('days') days?: number) {
    return this.reportsService.getReportTrends(days);
  }

  @Get('type/:type')
  @ApiOperation({ summary: 'Get reports by type (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Reports by type retrieved successfully',
  })
  async getReportsByType(
    @Param('type') type: ReportType,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ReportStatus,
  ) {
    return this.reportsService.getReportsByType(type, {
      page,
      limit,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async getReportById(@Param('id') id: string) {
    return this.reportsService.getReportById(id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update report status (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Report status updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async updateReportStatus(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() updateReportDto: UpdateReportDto,
  ) {
    return this.reportsService.updateReportStatus(
      id,
      req.user.id,
      updateReportDto,
    );
  }

  @Put('bulk-update')
  @ApiOperation({ summary: 'Bulk update reports (admin only)' })
  @ApiResponse({ status: 200, description: 'Reports updated successfully' })
  async bulkUpdateReports(
    @Request() req: AuthenticatedRequest,
    @Body()
    body: { reportIds: string[]; status: ReportStatus; resolution?: string },
  ) {
    return this.reportsService.bulkUpdateReports(
      body.reportIds,
      req.user.id,
      body.status,
      body.resolution,
    );
  }
}
