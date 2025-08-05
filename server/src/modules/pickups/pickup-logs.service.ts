import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreatePickupLogDto } from './dto/create-pickup-log.dto';

@Injectable()
export class PickupLogsService {
  constructor(private prisma: PrismaService) {}

  async createPickupLog(createPickupLogDto: CreatePickupLogDto) {
    const {
      claimId,
      pickupAssignmentId,
      verifiedBy,
      verificationPhotos,
      actualQuantity,
      qualityRating,
      condition,
      latitude,
      longitude,
      notes,
      issues,
      donorSignature,
      recipientSignature,
    } = createPickupLogDto;

    return this.prisma.pickupLog.create({
      data: {
        claimId,
        pickupAssignmentId,
        verifiedBy,
        verificationPhotos,
        actualQuantity,
        qualityRating,
        condition,
        latitude,
        longitude,
        notes,
        issues,
        donorSignature,
        recipientSignature,
      },
    });
  }

  async getPickupLogs(claimId?: string, pickupAssignmentId?: string) {
    const whereClause: any = {};

    if (claimId) {
      whereClause.claimId = claimId;
    }

    if (pickupAssignmentId) {
      whereClause.pickupAssignmentId = pickupAssignmentId;
    }

    return this.prisma.pickupLog.findMany({
      where: whereClause,
      orderBy: { verifiedAt: 'desc' },
    });
  }

  async getPickupLogById(id: string) {
    return this.prisma.pickupLog.findUnique({
      where: { id },
    });
  }
} 