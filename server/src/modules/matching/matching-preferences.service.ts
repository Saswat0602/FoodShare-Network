import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateMatchingPreferencesDto, UpdateMatchingPreferencesDto } from './dto/matching-preferences.dto';

@Injectable()
export class MatchingPreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMatchingPreferences(userId: string) {
    let preferences = await this.prisma.matchingPreferences.findUnique({
      where: { userId },
    });

    // If no preferences exist, create default ones
    if (!preferences) {
      preferences = await this.createDefaultPreferences(userId);
    }

    return preferences;
  }

  async createMatchingPreferences(userId: string, dto: CreateMatchingPreferencesDto) {
    // Check if preferences already exist
    const existing = await this.prisma.matchingPreferences.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new Error('Matching preferences already exist for this user');
    }

    return this.prisma.matchingPreferences.create({
      data: {
        userId,
        ...dto,
      },
    });
  }

  async updateMatchingPreferences(userId: string, dto: UpdateMatchingPreferencesDto) {
    const preferences = await this.prisma.matchingPreferences.findUnique({
      where: { userId },
    });

    if (!preferences) {
      // Create new preferences if they don't exist
      return this.prisma.matchingPreferences.create({
        data: {
          userId,
          ...dto,
        },
      });
    }

    return this.prisma.matchingPreferences.update({
      where: { userId },
      data: dto,
    });
  }

  async deleteMatchingPreferences(userId: string) {
    const preferences = await this.prisma.matchingPreferences.findUnique({
      where: { userId },
    });

    if (!preferences) {
      throw new NotFoundException('Matching preferences not found');
    }

    return this.prisma.matchingPreferences.delete({
      where: { userId },
    });
  }

  async resetMatchingPreferences(userId: string) {
    // Delete existing preferences and create default ones
    await this.prisma.matchingPreferences.deleteMany({
      where: { userId },
    });

    return this.createDefaultPreferences(userId);
  }

  private async createDefaultPreferences(userId: string) {
    return this.prisma.matchingPreferences.create({
      data: {
        userId,
        preferredCategories: [],
        acceptableCategories: [],
        dietaryRestrictions: [],
        maxDistance: 10.0,
        urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
        freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
        quantityPreferences: {
          min: 1,
          max: 100,
          unit: 'items'
        },
        timePreferences: {
          preferredHours: ['09:00', '12:00', '15:00', '18:00'],
          maxPickupDelay: 24
        },
        notificationSettings: {
          email: true,
          push: true,
          sms: false,
          frequency: 'immediate'
        },
        algorithmSettings: {
          prioritizeDistance: true,
          prioritizeUrgency: true,
          prioritizeFreshness: true,
          prioritizeQuantity: false
        }
      },
    });
  }
}
