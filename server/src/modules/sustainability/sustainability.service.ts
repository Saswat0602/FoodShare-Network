import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';

@Injectable()
export class SustainabilityService {
  constructor(private prisma: PrismaService) {}

  async getImpactStats() {
    const totalDonations = await this.prisma.donation.count({
      where: { status: 'COMPLETED' },
    });

    const totalClaims = await this.prisma.claim.count({
      where: { status: 'COMPLETED' },
    });

    const totalCarbonSaved = await this.prisma.impactStat.aggregate({
      _sum: { carbonSaved: true },
    });

    const totalMoneySaved = await this.prisma.impactStat.aggregate({
      _sum: { moneySaved: true },
    });

    return {
      totalDonations,
      totalClaims,
      totalCarbonSaved: totalCarbonSaved._sum.carbonSaved || 0,
      totalMoneySaved: totalMoneySaved._sum.moneySaved || 0,
    };
  }

  async getCarbonSaved() {
    const result = await this.prisma.impactStat.aggregate({
      _sum: { carbonSaved: true },
    });

    return {
      carbonSaved: result._sum.carbonSaved || 0,
    };
  }

  async getFoodWastePrevented() {
    const completedDonations = await this.prisma.donation.findMany({
      where: { status: 'COMPLETED' },
      select: { quantity: true, unit: true },
    });

    // Calculate total food waste prevented based on quantity and unit
    let totalWastePrevented = 0;
    for (const donation of completedDonations) {
      // Convert different units to kg for calculation
      switch (donation.unit?.toLowerCase()) {
        case 'kg':
          totalWastePrevented += donation.quantity;
          break;
        case 'g':
          totalWastePrevented += donation.quantity / 1000;
          break;
        case 'lb':
          totalWastePrevented += donation.quantity * 0.453592;
          break;
        default:
          totalWastePrevented += donation.quantity;
      }
    }

    return {
      foodWastePrevented: totalWastePrevented,
    };
  }

  async calculateImpact(donationId: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
      include: { claims: true },
    });

    if (!donation) {
      throw new Error('Donation not found');
    }

    // Calculate carbon footprint saved (rough estimation)
    const carbonSaved = donation.quantity * 2.5; // kg CO2 per kg of food

    // Calculate money saved (rough estimation)
    const moneySaved = donation.quantity * 5; // $5 per kg of food

    return {
      donationId,
      carbonSaved,
      moneySaved,
      peopleHelped: donation.claims.length,
    };
  }
}
