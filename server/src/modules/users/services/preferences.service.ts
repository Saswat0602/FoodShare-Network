import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class PreferencesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Update user preferences
   */
  async updatePreferences(userId: string, preferencesData: any) {
    return this.prisma.userPreferences.upsert({
      where: { userId },
      update: preferencesData,
      create: {
        userId,
        ...preferencesData,
      },
    });
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId: string) {
    return this.prisma.userPreferences.findUnique({
      where: { userId },
    });
  }

  /**
   * Update dietary preferences
   */
  async updateDietaryPreferences(userId: string, dietaryData: any) {
    return this.prisma.dietaryPreference.upsert({
      where: { userId },
      update: dietaryData,
      create: {
        userId,
        ...dietaryData,
      },
    });
  }

  /**
   * Get dietary preferences
   */
  async getDietaryPreferences(userId: string) {
    return this.prisma.dietaryPreference.findUnique({
      where: { userId },
    });
  }
}
