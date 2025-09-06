import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { MatchingPreferencesDto } from '../dto/matching-preferences.dto';

@Injectable()
export class MatchingPreferencesService {
  constructor(private prisma: PrismaService) {}

  async getMatchingPreferences(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferences: true,
        dietaryPreferences: true,
        addresses: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get or create matching preferences
    let matchingPreferences = await this.prisma.matchingPreferences.findUnique({
      where: { userId },
    });

    if (!matchingPreferences) {
      // Create default preferences
      matchingPreferences = await this.prisma.matchingPreferences.create({
        data: {
          userId,
          preferredCategories: [],
          acceptableCategories: [],
          dietaryRestrictions: [],
          maxDistance: 10,
          urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
          freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
          quantityPreferences: {
            min: 1,
            max: 100,
            unit: 'SERVINGS',
          },
          timePreferences: {
            preferredHours: ['09:00', '12:00', '18:00'],
            maxPickupDelay: 24, // hours
          },
          notificationSettings: {
            email: true,
            push: true,
            sms: false,
            frequency: 'IMMEDIATE',
          },
          algorithmSettings: {
            prioritizeDistance: true,
            prioritizeUrgency: true,
            prioritizeFreshness: true,
            considerDonorRating: true,
            considerUserRating: true,
          },
        },
      });
    }

    return {
      preferences: matchingPreferences,
      userPreferences: user.preferences,
      dietaryPreferences: user.dietaryPreferences,
      userAddresses: user.addresses,
    };
  }

  async updateMatchingPreferences(
    userId: string,
    preferencesDto: MatchingPreferencesDto,
  ) {
    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update or create matching preferences
    const updatedPreferences = await this.prisma.matchingPreferences.upsert({
      where: { userId },
      update: {
        preferredCategories: preferencesDto.preferredCategories || [],
        acceptableCategories: preferencesDto.acceptableCategories || [],
        dietaryRestrictions: preferencesDto.dietaryRestrictions || [],
        maxDistance: preferencesDto.maxDistance || 10,
        urgencyPreferences: preferencesDto.urgencyPreferences || [
          'HIGH',
          'MEDIUM',
          'LOW',
        ],
        freshnessPreferences: preferencesDto.freshnessPreferences || [
          'EXCELLENT',
          'GOOD',
          'ACCEPTABLE',
        ],
        quantityPreferences: preferencesDto.quantityPreferences || {
          min: 1,
          max: 100,
          unit: 'SERVINGS',
        },
        timePreferences: preferencesDto.timePreferences || {
          preferredHours: ['09:00', '12:00', '18:00'],
          maxPickupDelay: 24,
        },
        notificationSettings: preferencesDto.notificationSettings || {
          email: true,
          push: true,
          sms: false,
          frequency: 'IMMEDIATE',
        },
        algorithmSettings: preferencesDto.algorithmSettings || {
          prioritizeDistance: true,
          prioritizeUrgency: true,
          prioritizeFreshness: true,
          considerDonorRating: true,
          considerUserRating: true,
        },
      },
      create: {
        userId,
        preferredCategories: preferencesDto.preferredCategories || [],
        acceptableCategories: preferencesDto.acceptableCategories || [],
        dietaryRestrictions: preferencesDto.dietaryRestrictions || [],
        maxDistance: preferencesDto.maxDistance || 10,
        urgencyPreferences: preferencesDto.urgencyPreferences || [
          'HIGH',
          'MEDIUM',
          'LOW',
        ],
        freshnessPreferences: preferencesDto.freshnessPreferences || [
          'EXCELLENT',
          'GOOD',
          'ACCEPTABLE',
        ],
        quantityPreferences: preferencesDto.quantityPreferences || {
          min: 1,
          max: 100,
          unit: 'SERVINGS',
        },
        timePreferences: preferencesDto.timePreferences || {
          preferredHours: ['09:00', '12:00', '18:00'],
          maxPickupDelay: 24,
        },
        notificationSettings: preferencesDto.notificationSettings || {
          email: true,
          push: true,
          sms: false,
          frequency: 'IMMEDIATE',
        },
        algorithmSettings: preferencesDto.algorithmSettings || {
          prioritizeDistance: true,
          prioritizeUrgency: true,
          prioritizeFreshness: true,
          considerDonorRating: true,
          considerUserRating: true,
        },
      },
    });

    return {
      preferences: updatedPreferences,
      message: 'Matching preferences updated successfully',
    };
  }

  async resetMatchingPreferences(userId: string) {
    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete existing preferences
    await this.prisma.matchingPreferences.deleteMany({
      where: { userId },
    });

    // Create default preferences
    const defaultPreferences = await this.prisma.matchingPreferences.create({
      data: {
        userId,
        preferredCategories: [],
        acceptableCategories: [],
        dietaryRestrictions: [],
        maxDistance: 10,
        urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
        freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
        quantityPreferences: {
          min: 1,
          max: 100,
          unit: 'SERVINGS',
        },
        timePreferences: {
          preferredHours: ['09:00', '12:00', '18:00'],
          maxPickupDelay: 24,
        },
        notificationSettings: {
          email: true,
          push: true,
          sms: false,
          frequency: 'IMMEDIATE',
        },
        algorithmSettings: {
          prioritizeDistance: true,
          prioritizeUrgency: true,
          prioritizeFreshness: true,
          considerDonorRating: true,
          considerUserRating: true,
        },
      },
    });

    return {
      preferences: defaultPreferences,
      message: 'Matching preferences reset to default successfully',
    };
  }

  async getMatchingSettings(userId: string) {
    const preferences = await this.getMatchingPreferences(userId);

    return {
      settings: {
        algorithm: preferences.preferences.algorithmSettings,
        notifications: preferences.preferences.notificationSettings,
        time: preferences.preferences.timePreferences,
        quantity: preferences.preferences.quantityPreferences,
      },
      preferences: preferences.preferences,
    };
  }

  async updateMatchingSettings(userId: string, settings: any) {
    const currentPreferences = await this.getMatchingPreferences(userId);

    const updatedPreferences = await this.prisma.matchingPreferences.update({
      where: { userId },
      data: {
        algorithmSettings: {
          ...(currentPreferences.preferences.algorithmSettings as any),
          ...settings.algorithm,
        },
        notificationSettings: {
          ...(currentPreferences.preferences.notificationSettings as any),
          ...settings.notifications,
        },
        timePreferences: {
          ...(currentPreferences.preferences.timePreferences as any),
          ...settings.time,
        },
        quantityPreferences: {
          ...(currentPreferences.preferences.quantityPreferences as any),
          ...settings.quantity,
        },
      },
    });

    return {
      settings: {
        algorithm: updatedPreferences.algorithmSettings,
        notifications: updatedPreferences.notificationSettings,
        time: updatedPreferences.timePreferences,
        quantity: updatedPreferences.quantityPreferences,
      },
      message: 'Matching settings updated successfully',
    };
  }
}
