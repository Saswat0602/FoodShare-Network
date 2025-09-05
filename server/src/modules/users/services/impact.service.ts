import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class ImpactService {
  constructor(private prisma: PrismaService) {}

  /**
   * Add impact statistics for user
   */
  async addImpactStat(
    userId: string,
    impactData: {
      donationsMade?: number;
      donationsReceived?: number;
      claimsMade?: number;
      claimsReceived?: number;
      volunteerHours?: number;
      carbonSaved?: number;
      moneySaved?: number;
      peopleHelped?: number;
    },
  ) {
    return this.prisma.impactStat.create({
      data: {
        userId,
        date: new Date(),
        ...impactData,
      },
    });
  }

  /**
   * Get impact statistics for user
   */
  async getImpactStats(userId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.prisma.impactStat.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
        },
      },
      orderBy: { date: 'desc' },
    });
  }
}
