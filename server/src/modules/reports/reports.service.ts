import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportType, ReportStatus } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async createReport(userId: string, createReportDto: CreateReportDto) {
    const {
      reportedUserId,
      donationId,
      claimId,
      type,
      title,
      description,
      evidence,
    } = createReportDto;

    // Use transaction for atomic operation
    const report = await this.prisma.$transaction(async (tx) => {
      // Validate that user is not reporting themselves
      if (reportedUserId && reportedUserId === userId) {
        throw new BadRequestException('You cannot report yourself');
      }

      // Check if user has already reported this entity
      const existingReport = await tx.report.findFirst({
        where: {
          reporterId: userId,
          reportedUserId,
          donationId,
          claimId,
          type,
          status: { in: ['PENDING', 'UNDER_REVIEW'] },
        },
        select: { id: true },
      });

      if (existingReport) {
        throw new BadRequestException('You have already reported this entity');
      }

      // Create report with optimized includes
      const newReport = await tx.report.create({
        data: {
          reporterId: userId,
          reportedUserId,
          donationId,
          claimId,
          type,
          title,
          description,
          evidence,
        },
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
                  avatar: true,
                },
              },
            },
          },
          reportedUser: reportedUserId
            ? {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                      displayName: true,
                      avatar: true,
                    },
                  },
                },
              }
            : undefined,
        },
      });

      return newReport;
    });

    return report;
  }

  async getReports(
    filters: {
      page?: number;
      limit?: number;
      status?: ReportStatus;
      type?: ReportType;
      reporterId?: string;
      reportedUserId?: string;
    } = {},
  ) {
    const {
      page = 1,
      limit = 20,
      status,
      type,
      reporterId,
      reportedUserId,
    } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (status) {
      whereClause.status = status;
    }

    if (type) {
      whereClause.type = type;
    }

    if (reporterId) {
      whereClause.reporterId = reporterId;
    }

    if (reportedUserId) {
      whereClause.reportedUserId = reportedUserId;
    }

    // Use optimized query with selective includes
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
                  avatar: true,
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
                  avatar: true,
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

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getReportById(reportId: string) {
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
                avatar: true,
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
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    return report;
  }

  async updateReportStatus(
    reportId: string,
    adminId: string,
    updateReportDto: UpdateReportDto,
  ) {
    const { status, resolution } = updateReportDto;

    // Use transaction for atomic operation
    const updatedReport = await this.prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          status: true,
          reportedUserId: true,
          type: true,
        },
      });

      if (!report) {
        throw new NotFoundException('Report not found');
      }

      if (report.status === 'RESOLVED' || report.status === 'DISMISSED') {
        throw new BadRequestException(
          'Cannot update resolved or dismissed report',
        );
      }

      const updated = await tx.report.update({
        where: { id: reportId },
        data: {
          status,
          resolution,
          resolvedBy: adminId,
          resolvedAt: new Date(),
        },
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
                  avatar: true,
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
                  avatar: true,
                },
              },
            },
          },
        },
      });

      // If report is resolved and involves a user, update user status
      if (status === 'RESOLVED' && report.reportedUserId) {
        await this.handleReportResolution(
          tx,
          report.reportedUserId,
          report.type,
        );
      }

      return updated;
    });

    return updatedReport;
  }

  async getUserReports(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      status?: ReportStatus;
      type?: ReportType;
    } = {},
  ) {
    const { page = 1, limit = 20, status, type } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {
      OR: [{ reporterId: userId }, { reportedUserId: userId }],
    };

    if (status) {
      whereClause.status = status;
    }

    if (type) {
      whereClause.type = type;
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
                  avatar: true,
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
                  avatar: true,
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

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getReportStats() {
    const stats = await this.prisma.report.groupBy({
      by: ['status', 'type'],
      _count: { status: true },
    });

    const totalReports = await this.prisma.report.count();
    const pendingReports = await this.prisma.report.count({
      where: { status: 'PENDING' },
    });

    const underReviewReports = await this.prisma.report.count({
      where: { status: 'UNDER_REVIEW' },
    });

    const resolvedReports = await this.prisma.report.count({
      where: { status: 'RESOLVED' },
    });

    const dismissedReports = await this.prisma.report.count({
      where: { status: 'DISMISSED' },
    });

    return {
      totalReports,
      pendingReports,
      underReviewReports,
      resolvedReports,
      dismissedReports,
      byType: stats.reduce(
        (acc, stat) => {
          if (!acc[stat.type]) {
            acc[stat.type] = {};
          }
          acc[stat.type][stat.status] = stat._count.status;
          return acc;
        },
        {} as Record<string, Record<string, number>>,
      ),
    };
  }

  async getReportsByType(
    type: ReportType,
    filters: {
      page?: number;
      limit?: number;
      status?: ReportStatus;
    } = {},
  ) {
    const { page = 1, limit = 20, status } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = { type };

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
                  avatar: true,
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
                  avatar: true,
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

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async handleReportResolution(
    tx: any,
    userId: string,
    _reportType: ReportType,
  ) {
    // Get user's report count
    const reportCount = await tx.report.count({
      where: {
        reportedUserId: userId,
        status: 'RESOLVED',
      },
    });

    // Apply penalties based on report count and type
    if (reportCount >= 3) {
      await tx.user.update({
        where: { id: userId },
        data: {
          isActive: false,
          verificationStatus: 'REJECTED',
        },
      });
    } else if (reportCount >= 2) {
      await tx.user.update({
        where: { id: userId },
        data: {
          verificationStatus: 'PENDING',
        },
      });
    }
  }

  async bulkUpdateReports(
    reportIds: string[],
    adminId: string,
    status: ReportStatus,
    resolution?: string,
  ) {
    return this.prisma.report.updateMany({
      where: {
        id: { in: reportIds },
        status: { notIn: ['RESOLVED', 'DISMISSED'] },
      },
      data: {
        status,
        resolution,
        resolvedBy: adminId,
        resolvedAt: new Date(),
      },
    });
  }

  async getReportTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.report.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate },
      },
      _count: { createdAt: true },
    });

    return trends.map((trend) => ({
      date: trend.createdAt,
      count: trend._count.createdAt,
    }));
  }
}
