import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import {
  ReportsQueryDto,
  UpdateReportStatusDto,
  AdminReportDto,
  ReportsManagementResponseDto,
} from '../dto/reports.dto';
import { ReportStatus } from '@prisma/client';

@Injectable()
export class AdminReportsService {
  constructor(private prisma: PrismaService) {}

  async getReports(
    query: ReportsQueryDto,
  ): Promise<ReportsManagementResponseDto> {
    const { page = 1, limit = 10, type, status } = query;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (type) {
      whereClause.type = type;
    }

    if (status) {
      whereClause.status = status;
    }

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where: whereClause,
        include: {
          reporter: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                },
              },
            },
          },
          reportedUser: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.report.count({ where: whereClause }),
    ]);

    const formattedReports: AdminReportDto[] = reports.map((report) => ({
      id: report.id,
      type: report.type,
      status: report.status,
      reporterName: this.getUserDisplayName(report.reporter),
      reportedUserName: this.getUserDisplayName(report.reportedUser),
      description: report.description,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt || undefined,
      resolution: report.resolution || undefined,
    }));

    return {
      reports: formattedReports,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateReportStatus(
    reportId: string,
    updateDto: UpdateReportStatusDto,
    adminId: string,
  ): Promise<AdminReportDto> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const updateData: any = {
      status: updateDto.status,
      reviewedBy: adminId,
    };

    if (
      updateDto.status === ReportStatus.RESOLVED ||
      updateDto.status === ReportStatus.DISMISSED
    ) {
      updateData.resolvedAt = new Date();
      updateData.resolution = updateDto.resolution;
    }

    const updatedReport = await this.prisma.report.update({
      where: { id: reportId },
      data: updateData,
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });

    // Log the admin action
    await this.prisma.activityLog.create({
      data: {
        userId: adminId,
        action: 'REPORT_STATUS_UPDATED',
        description: `Updated report ${reportId} status to ${updateDto.status}`,
        entity: 'report',
        metadata: {
          reportId,
          oldStatus: report.status,
          newStatus: updateDto.status,
          resolution: updateDto.resolution,
        },
      },
    });

    return {
      id: updatedReport.id,
      type: updatedReport.type,
      status: updatedReport.status,
      reporterName: this.getUserDisplayName(updatedReport.reporter),
      reportedUserName: this.getUserDisplayName(updatedReport.reportedUser),
      description: updatedReport.description,
      createdAt: updatedReport.createdAt,
      resolvedAt: updatedReport.resolvedAt || undefined,
      resolution: updatedReport.resolution || undefined,
    };
  }

  async getReportById(reportId: string): Promise<AdminReportDto> {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return {
      id: report.id,
      type: report.type,
      status: report.status,
      reporterName: this.getUserDisplayName(report.reporter),
      reportedUserName: this.getUserDisplayName(report.reportedUser),
      description: report.description,
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt || undefined,
      resolution: report.resolution || undefined,
    };
  }

  async getReportStatistics() {
    const [
      totalReports,
      pendingReports,
      underReviewReports,
      resolvedReports,
      dismissedReports,
      recentReports,
    ] = await Promise.all([
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: ReportStatus.PENDING } }),
      this.prisma.report.count({
        where: { status: ReportStatus.UNDER_REVIEW },
      }),
      this.prisma.report.count({ where: { status: ReportStatus.RESOLVED } }),
      this.prisma.report.count({ where: { status: ReportStatus.DISMISSED } }),
      this.prisma.report.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: {
            select: {
              profile: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
      }),
    ]);

    return {
      totalReports,
      pendingReports,
      underReviewReports,
      resolvedReports,
      dismissedReports,
      recentReports: recentReports.map((report) => ({
        id: report.id,
        type: report.type,
        reporterName: this.getUserDisplayName(report.reporter),
        createdAt: report.createdAt,
      })),
    };
  }

  async getReportsHistory(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const reports = await this.prisma.report.findMany({
      where: { createdAt: { gte: startDate } },
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reports.map((report) => ({
      id: report.id,
      type: report.type,
      status: report.status,
      title: report.title,
      description: report.description,
      reporterName: this.getUserDisplayName(report.reporter),
      reportedUserName: this.getUserDisplayName(report.reportedUser),
      createdAt: report.createdAt,
      resolvedAt: report.resolvedAt,
      resolution: report.resolution,
    }));
  }

  async downloadReport(reportId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return {
      success: true,
      report: {
        id: report.id,
        type: report.type,
        status: report.status,
        title: report.title,
        description: report.description,
        evidence: report.evidence,
        reporterName: this.getUserDisplayName(report.reporter),
        reportedUserName: this.getUserDisplayName(report.reportedUser),
        createdAt: report.createdAt,
        resolvedAt: report.resolvedAt,
        resolution: report.resolution,
      },
      downloadUrl: `/api/v1/admin/reports/download/${reportId}/file`,
      format: 'json',
    };
  }

  async getReportStats(days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));

    const [
      totalReports,
      pendingReports,
      resolvedReports,
      dismissedReports,
      reportsByType,
      reportsByStatus,
    ] = await Promise.all([
      this.prisma.report.count({
        where: { createdAt: { gte: startDate } },
      }),
      this.prisma.report.count({
        where: {
          createdAt: { gte: startDate },
          status: 'PENDING',
        },
      }),
      this.prisma.report.count({
        where: {
          createdAt: { gte: startDate },
          status: 'RESOLVED',
        },
      }),
      this.prisma.report.count({
        where: {
          createdAt: { gte: startDate },
          status: 'DISMISSED',
        },
      }),
      this.prisma.report.groupBy({
        by: ['type'],
        where: { createdAt: { gte: startDate } },
        _count: { id: true },
      }),
      this.prisma.report.groupBy({
        by: ['status'],
        where: { createdAt: { gte: startDate } },
        _count: { id: true },
      }),
    ]);

    return {
      totalReports,
      pendingReports,
      resolvedReports,
      dismissedReports,
      reportsByType: reportsByType.map((item) => ({
        type: item.type,
        count: item._count.id,
      })),
      reportsByStatus: reportsByStatus.map((item) => ({
        status: item.status,
        count: item._count.id,
      })),
      period: `${days || 30} days`,
    };
  }

  async getReportTrends(days?: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days || 30));

    const trends = await this.prisma.report.groupBy({
      by: ['createdAt', 'type'],
      where: { createdAt: { gte: startDate } },
      _count: { id: true },
      orderBy: { createdAt: 'asc' },
    });

    return {
      trends: trends.map((item) => ({
        date: item.createdAt.toISOString().split('T')[0],
        type: item.type,
        count: item._count.id,
      })),
      period: `${days || 30} days`,
    };
  }

  private getUserDisplayName(user: any): string {
    if (!user) return 'Unknown User';

    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }

    if (user.profile?.displayName) {
      return user.profile.displayName;
    }

    return user.email || 'Unknown User';
  }
}
