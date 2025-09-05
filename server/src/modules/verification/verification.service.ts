import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateVerificationDocumentDto } from './dto/create-verification-document.dto';
import { UpdateVerificationStatusDto } from './dto/update-verification-status.dto';
import { VerificationStatus } from '@prisma/client';

@Injectable()
export class VerificationService {
  constructor(private prisma: PrismaService) {}

  async submitVerificationDocument(
    userId: string,
    createVerificationDocumentDto: CreateVerificationDocumentDto,
  ) {
    const { documentType, documentUrl, documentNumber } =
      createVerificationDocumentDto;

    // Use transaction for atomic operation
    const verificationDocument = await this.prisma.$transaction(async (tx) => {
      // Check if user already has a pending or verified document of this type
      const existingDocument = await tx.verificationDocument.findFirst({
        where: {
          userId,
          documentType,
          status: { in: ['PENDING', 'VERIFIED'] },
        },
        select: { id: true },
      });

      if (existingDocument) {
        throw new BadRequestException(
          'You already have a pending or verified document of this type',
        );
      }

      // Create verification document
      const newDocument = await tx.verificationDocument.create({
        data: {
          userId,
          documentType,
          documentUrl,
          documentNumber,
          status: VerificationStatus.PENDING,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      // Update user verification status to pending
      await tx.user.update({
        where: { id: userId },
        data: {
          verificationStatus: VerificationStatus.PENDING,
        },
      });

      return newDocument;
    });

    return verificationDocument;
  }

  async getVerificationDocuments(userId: string) {
    return this.prisma.verificationDocument.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
                organizationName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVerificationDocumentById(documentId: string) {
    const document = await this.prisma.verificationDocument.findUnique({
      where: { id: documentId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
                organizationName: true,
              },
            },
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundException('Verification document not found');
    }

    return document;
  }

  async updateVerificationStatus(
    documentId: string,
    adminId: string,
    updateVerificationStatusDto: UpdateVerificationStatusDto,
  ) {
    const { status, reviewNotes } = updateVerificationStatusDto;

    // Use transaction for atomic operation
    const updatedDocument = await this.prisma.$transaction(async (tx) => {
      const document = await tx.verificationDocument.findUnique({
        where: { id: documentId },
        select: {
          id: true,
          userId: true,
          status: true,
          documentType: true,
        },
      });

      if (!document) {
        throw new NotFoundException('Verification document not found');
      }

      if (
        document.status === VerificationStatus.VERIFIED ||
        document.status === VerificationStatus.REJECTED
      ) {
        throw new BadRequestException(
          'Document status cannot be changed once verified or rejected',
        );
      }

      // Update verification document
      const updated = await tx.verificationDocument.update({
        where: { id: documentId },
        data: {
          status,
          reviewedBy: adminId,
          reviewedAt: new Date(),
          reviewNotes,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      // Update user verification status based on document status
      if (status === VerificationStatus.VERIFIED) {
        await tx.user.update({
          where: { id: document.userId },
          data: {
            isVerified: true,
            verificationStatus: VerificationStatus.VERIFIED,
          },
        });
      } else if (status === VerificationStatus.REJECTED) {
        await tx.user.update({
          where: { id: document.userId },
          data: {
            verificationStatus: VerificationStatus.REJECTED,
          },
        });
      }

      return updated;
    });

    return updatedDocument;
  }

  async getPendingVerifications(
    filters: {
      page?: number;
      limit?: number;
      documentType?: string;
    } = {},
  ) {
    const { page = 1, limit = 20, documentType } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = {
      status: VerificationStatus.PENDING,
    };

    if (documentType) {
      whereClause.documentType = documentType;
    }

    const [documents, total] = await Promise.all([
      this.prisma.verificationDocument.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  organizationName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.verificationDocument.count({ where: whereClause }),
    ]);

    return {
      documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getVerificationStats() {
    const stats = await this.prisma.verificationDocument.groupBy({
      by: ['status', 'documentType'],
      _count: { status: true },
    });

    const totalDocuments = await this.prisma.verificationDocument.count();
    const pendingDocuments = await this.prisma.verificationDocument.count({
      where: { status: VerificationStatus.PENDING },
    });

    const verifiedDocuments = await this.prisma.verificationDocument.count({
      where: { status: VerificationStatus.VERIFIED },
    });

    const rejectedDocuments = await this.prisma.verificationDocument.count({
      where: { status: VerificationStatus.REJECTED },
    });

    return {
      totalDocuments,
      pendingDocuments,
      verifiedDocuments,
      rejectedDocuments,
      byType: stats.reduce(
        (acc, stat) => {
          if (!acc[stat.documentType]) {
            acc[stat.documentType] = {};
          }
          acc[stat.documentType][stat.status] = stat._count.status;
          return acc;
        },
        {} as Record<string, Record<string, number>>,
      ),
    };
  }

  async bulkUpdateVerificationStatus(
    documentIds: string[],
    adminId: string,
    status: VerificationStatus,
    reviewNotes?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      // Update all documents
      await tx.verificationDocument.updateMany({
        where: {
          id: { in: documentIds },
          status: VerificationStatus.PENDING,
        },
        data: {
          status,
          reviewedBy: adminId,
          reviewedAt: new Date(),
          reviewNotes,
        },
      });

      // Get user IDs for these documents
      const documents = await tx.verificationDocument.findMany({
        where: { id: { in: documentIds } },
        select: { userId: true },
      });

      const userIds = [...new Set(documents.map((doc) => doc.userId))];

      // Update user verification status
      if (status === VerificationStatus.VERIFIED) {
        await tx.user.updateMany({
          where: { id: { in: userIds } },
          data: {
            isVerified: true,
            verificationStatus: VerificationStatus.VERIFIED,
          },
        });
      } else if (status === VerificationStatus.REJECTED) {
        await tx.user.updateMany({
          where: { id: { in: userIds } },
          data: {
            verificationStatus: VerificationStatus.REJECTED,
          },
        });
      }

      return { updatedCount: documentIds.length };
    });
  }

  async getVerificationHistory(userId: string) {
    return this.prisma.verificationDocument.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                displayName: true,
                organizationName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async checkUserVerificationStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        isVerified: true,
        verificationStatus: true,
        verificationDocuments: {
          select: {
            id: true,
            documentType: true,
            status: true,
            createdAt: true,
            reviewedAt: true,
            reviewNotes: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getVerificationTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.verificationDocument.groupBy({
      by: ['createdAt', 'status'],
      where: {
        createdAt: { gte: startDate },
      },
      _count: { status: true },
    });

    return trends.map((trend) => ({
      date: trend.createdAt,
      status: trend.status,
      count: trend._count.status,
    }));
  }

  async expireVerificationDocuments() {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() - 90); // 90 days old

    const expiredDocuments = await this.prisma.verificationDocument.findMany({
      where: {
        status: VerificationStatus.PENDING,
        createdAt: { lt: expiryDate },
      },
    });

    for (const document of expiredDocuments) {
      await this.prisma.verificationDocument.update({
        where: { id: document.id },
        data: {
          status: VerificationStatus.EXPIRED,
          reviewNotes: 'Document expired automatically after 90 days',
        },
      });
    }

    return { expiredCount: expiredDocuments.length };
  }
}
