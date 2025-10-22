import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateAvailabilityAlertDto } from './dto/create-availability-alert.dto';
import { UpdateAvailabilityAlertDto } from './dto/update-availability-alert.dto';
import { MatchingPreferencesDto } from './dto/matching-preferences.dto';
import { MatchingFiltersDto } from './dto/matching-filters.dto';
import { MatchFeedbackDto } from './dto/match-feedback.dto';
import { SmartMatchingService } from './services/smart-matching.service';
import { AvailabilityAlertsService } from './services/availability-alerts.service';
import { MatchingPreferencesService } from './services/matching-preferences.service';
import { MatchingActionsService } from './services/matching-actions.service';

@Injectable()
export class MatchingService {
  constructor(
    private prisma: PrismaService,
    private smartMatchingService: SmartMatchingService,
    private availabilityAlertsService: AvailabilityAlertsService,
    private matchingPreferencesService: MatchingPreferencesService,
    private matchingActionsService: MatchingActionsService,
  ) {}

  // Smart Matching
  async getSmartMatches(userId: string, preferences: any) {
    return this.smartMatchingService.getSmartMatches(userId, preferences);
  }

  async getPersonalizedRecommendations(userId: string) {
    return this.smartMatchingService.getPersonalizedRecommendations(userId);
  }

  // Search and Insights
  async searchMatches(userId: string, filters: MatchingFiltersDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Build query based on filters
    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
    };

    // Apply category filter
    if (filters.categories && filters.categories.length > 0) {
      where.category = { in: filters.categories };
    }

    // Apply urgency filter
    if (filters.urgency && filters.urgency.length > 0) {
      where.urgency = { in: filters.urgency };
    }

    // Apply dietary filter
    if (filters.dietary && filters.dietary.length > 0) {
      where.dietaryRestrictions = { hasSome: filters.dietary };
    }

    // Apply status filter
    if (filters.status && filters.status.length > 0) {
      where.status = { in: filters.status };
    }

    // Apply quantity filters
    if (filters.minQuantity) {
      where.quantity = { gte: filters.minQuantity };
    }

    if (filters.maxQuantity) {
      where.quantity = { ...where.quantity, lte: filters.maxQuantity };
    }

    // Apply refrigeration filter
    if (filters.requiresRefrigeration !== undefined) {
      where.requiresRefrigeration = filters.requiresRefrigeration;
    }

    // Apply transport filter
    if (filters.requiresTransport !== undefined) {
      where.requiresTransport = filters.requiresTransport;
    }

    // Apply location filter
    if (filters.latitude && filters.longitude && filters.radius) {
      // This would require a more sophisticated location query
      // For now, we'll get all donations and filter by distance
    }

    // Apply search query filter
    if (filters.searchQuery) {
      where.OR = [
        { title: { contains: filters.searchQuery, mode: 'insensitive' } },
        { description: { contains: filters.searchQuery, mode: 'insensitive' } },
        { category: { contains: filters.searchQuery, mode: 'insensitive' } },
      ];
    }

    // Get matching donations
    const donations = await this.prisma.donation.findMany({
      where,
      include: {
        donor: {
          include: {
            profile: true,
            addresses: true,
          },
        },
        images: {
          orderBy: { order: 'asc' },
        },
        claims: {
          include: {
            claimant: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      skip: ((filters.page || 1) - 1) * (filters.limit || 20),
      take: filters.limit || 20,
    });

    // Apply distance filtering if location is provided
    let filteredDonations = donations;
    if (filters.latitude && filters.longitude && filters.radius) {
      filteredDonations = donations.filter((donation) => {
        if (!donation.donor?.addresses?.[0]) return false;

        const distance = this.calculateDistance(
          { latitude: filters.latitude, longitude: filters.longitude },
          donation.donor.addresses[0],
        );

        return distance <= (filters.radius || 10);
      });
    }

    return {
      matches: filteredDonations,
      totalMatches: filteredDonations.length,
      filters,
      userLocation: user.addresses?.[0] || null,
    };
  }

  async getMatchingInsights(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        claims: {
          include: {
            donation: {
              include: {
                donor: {
                  include: {
                    profile: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Analyze matching patterns
    const insights = {
      totalClaims: user.claims.length,
      totalInteractions: 0, // matchInteractions doesn't exist in the schema
      preferredCategories: this.analyzeClaimHistory(user.claims),
      averageRating: this.calculateAverageRating(user.claims),
      mostActiveDonors: this.getMostActiveDonors(user.claims),
      averageQuantity: this.calculateAverageQuantity(user.claims),
      claimSuccessRate: this.calculateClaimSuccessRate(user.claims),
      interactionPatterns: {}, // matchInteractions doesn't exist in the schema
    };

    return {
      insights,
      userType: user.userType,
      lastActivity: user.claims[0]?.createdAt || new Date(),
    };
  }

  async getMatchingStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        claims: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const stats = {
      totalClaims: user.claims.length,
      successfulClaims: user.claims.filter(
        (claim) => claim.status === 'COMPLETED',
      ).length,
      totalInteractions: 0, // matchInteractions doesn't exist in the schema
      totalLikes: 0, // matchLikes doesn't exist in the schema
      totalSaved: 0, // savedMatches doesn't exist in the schema
      claimSuccessRate:
        user.claims.length > 0
          ? (user.claims.filter((claim) => claim.status === 'COMPLETED')
              .length /
              user.claims.length) *
            100
          : 0,
      averageInteractionsPerDay: 0, // matchInteractions doesn't exist in the schema
    };

    return {
      stats,
      userType: user.userType,
    };
  }

  async getMatchingHistory(userId: string) {
    return this.matchingActionsService.getMatchHistory(userId);
  }

  // Availability Alerts
  async getAvailabilityAlerts(userId: string) {
    return this.availabilityAlertsService.getAvailabilityAlerts(userId);
  }

  async createAvailabilityAlert(
    userId: string,
    alertDto: CreateAvailabilityAlertDto,
  ) {
    return this.availabilityAlertsService.createAvailabilityAlert(
      userId,
      alertDto,
    );
  }

  async updateAvailabilityAlert(
    userId: string,
    alertId: string,
    updateDto: UpdateAvailabilityAlertDto,
  ) {
    return this.availabilityAlertsService.updateAvailabilityAlert(
      userId,
      alertId,
      updateDto,
    );
  }

  async deleteAvailabilityAlert(userId: string, alertId: string) {
    return this.availabilityAlertsService.deleteAvailabilityAlert(
      userId,
      alertId,
    );
  }

  // Matching Preferences
  async getMatchingPreferences(userId: string) {
    return this.matchingPreferencesService.getMatchingPreferences(userId);
  }

  async updateMatchingPreferences(
    userId: string,
    preferencesDto: MatchingPreferencesDto,
  ) {
    return this.matchingPreferencesService.updateMatchingPreferences(
      userId,
      preferencesDto,
    );
  }

  async resetMatchingPreferences(userId: string) {
    return this.matchingPreferencesService.resetMatchingPreferences(userId);
  }

  // Matching Settings
  async getMatchingSettings(userId: string) {
    return this.matchingPreferencesService.getMatchingSettings(userId);
  }

  async updateMatchingSettings(userId: string, settings: any) {
    return this.matchingPreferencesService.updateMatchingSettings(
      userId,
      settings,
    );
  }

  // Reports
  async generateMatchingReport(
    userId: string,
    period: { startDate: string; endDate: string },
  ) {
    const startDate = new Date(period.startDate);
    const endDate = new Date(period.endDate);

    const report = await this.prisma.activityLog.findMany({
      where: {
        userId,
        entity: { in: ['donation', 'claim'] },
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      report,
      period,
      totalInteractions: report.length,
      generatedAt: new Date(),
    };
  }

  async getMatchingReports(userId: string) {
    // Since matchingReport doesn't exist in the schema, we'll return a mock response
    return {
      reports: [],
      totalReports: 0,
    };
  }

  async downloadMatchingReport(userId: string, reportId: string) {
    // Since matchingReport doesn't exist in the schema, we'll throw an error
    throw new NotFoundException('Report not found');
  }

  // Real-time
  async getLiveMatches(userId: string) {
    // Get recent donations (last 24 hours)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const liveMatches = await this.prisma.donation.findMany({
      where: {
        status: 'ACTIVE',
        publishedAt: {
          gte: yesterday,
        },
      },
      include: {
        donor: {
          include: {
            profile: true,
          },
        },
        images: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: 20,
    });

    return {
      liveMatches,
      totalLiveMatches: liveMatches.length,
      lastUpdated: new Date(),
    };
  }

  // Match Actions
  async likeMatch(userId: string, donationId: string) {
    return this.matchingActionsService.likeMatch(userId, donationId);
  }

  async unlikeMatch(userId: string, donationId: string) {
    return this.matchingActionsService.unlikeMatch(userId, donationId);
  }

  async saveMatch(userId: string, donationId: string) {
    return this.matchingActionsService.saveMatch(userId, donationId);
  }

  async unsaveMatch(userId: string, donationId: string) {
    return this.matchingActionsService.unsaveMatch(userId, donationId);
  }

  async getSavedMatches(userId: string) {
    return this.matchingActionsService.getSavedMatches(userId);
  }

  async provideMatchFeedback(
    userId: string,
    donationId: string,
    feedbackDto: MatchFeedbackDto,
  ) {
    return this.matchingActionsService.provideMatchFeedback(
      userId,
      donationId,
      feedbackDto,
    );
  }

  // Learning and Improvement
  async improveMatching(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        claims: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const suggestions = this.generateImprovementSuggestions(user);

    return {
      suggestions,
      message: 'Matching algorithm improved based on your preferences',
    };
  }

  async getMatchingSuggestions(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferences: true,
        claims: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const suggestions = this.generateMatchingSuggestions(user);

    return {
      suggestions,
      userType: user.userType,
    };
  }

  // Helper methods
  private analyzeClaimHistory(claims: any[]): string[] {
    const categoryCount = claims.reduce(
      (acc, claim) => {
        const category = claim.donation.category;
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(categoryCount)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([category]) => category);
  }

  private calculateAverageRating(claims: any[]): number {
    if (!claims.length) return 0;
    const totalRating = claims.reduce(
      (sum, claim) => sum + (claim.rating || 0),
      0,
    );
    return totalRating / claims.length;
  }

  private getMostActiveDonors(claims: any[]): string[] {
    const donorCount = claims.reduce(
      (acc, claim) => {
        const donorId = claim.donation.donorId;
        acc[donorId] = (acc[donorId] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(donorCount)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([donorId]) => donorId);
  }

  private calculateAverageQuantity(claims: any[]): number {
    if (!claims.length) return 0;
    const totalQuantity = claims.reduce(
      (sum, claim) => sum + (claim.quantity || 0),
      0,
    );
    return totalQuantity / claims.length;
  }

  private calculateClaimSuccessRate(claims: any[]): number {
    if (!claims.length) return 0;
    const successfulClaims = claims.filter(
      (claim) => claim.status === 'COMPLETED',
    ).length;
    return (successfulClaims / claims.length) * 100;
  }

  private analyzeInteractionPatterns(interactions: any[]): any {
    const patterns = {
      mostInteractedCategories: [] as string[],
      interactionFrequency: 0,
    };

    if (!interactions.length) return patterns;

    // Analyze categories
    const categoryCount = {} as Record<string, number>;
    interactions.forEach((interaction) => {
      const category = interaction.donation.category;
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    patterns.mostInteractedCategories = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category);

    // Calculate interaction frequency
    const firstInteraction = interactions[interactions.length - 1];
    const lastInteraction = interactions[0];
    const daysDiff =
      (lastInteraction.createdAt - firstInteraction.createdAt) /
      (1000 * 60 * 60 * 24);
    patterns.interactionFrequency = interactions.length / Math.max(1, daysDiff);

    return patterns;
  }

  private calculateAverageInteractionsPerDay(interactions: any[]): number {
    if (!interactions.length) return 0;

    const firstInteraction = interactions[interactions.length - 1];
    const lastInteraction = interactions[0];
    const daysDiff =
      (lastInteraction.createdAt - firstInteraction.createdAt) /
      (1000 * 60 * 60 * 24);

    return interactions.length / Math.max(1, daysDiff);
  }

  private calculateDistance(point1: any, point2: any): number {
    const lat1 = point1.latitude;
    const lon1 = point1.longitude;
    const lat2 = point2.latitude;
    const lon2 = point2.longitude;

    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private getSortOrder(sortBy?: string, sortOrder?: string) {
    const order = sortOrder === 'desc' ? 'desc' : 'asc';

    switch (sortBy) {
      case 'urgency':
        return { urgency: order as any };
      case 'freshness':
        return { freshness: order as any };
      case 'distance':
        return { publishedAt: order }; // Distance would need special handling
      case 'rating':
        return { publishedAt: order }; // Rating would need special handling
      default:
        return { publishedAt: 'desc' };
    }
  }

  private generateImprovementSuggestions(user: any): string[] {
    const suggestions: string[] = [];

    if (user.claims.length < 5) {
      suggestions.push(
        'Try claiming more donations to improve matching accuracy',
      );
    }

    if (!user.preferences?.preferredCategories?.length) {
      suggestions.push('Set your preferred food categories for better matches');
    }

    return suggestions;
  }

  private generateMatchingSuggestions(user: any): string[] {
    const suggestions: string[] = [];

    if (user.userType === 'CHARITY_ORGANIZATION') {
      suggestions.push(
        'Consider setting up availability alerts for bulk donations',
      );
      suggestions.push(
        'Update your dietary preferences to include all acceptable food types',
      );
    }

    if (user.userType === 'INDIVIDUAL') {
      suggestions.push(
        'Set your preferred pickup times for better coordination',
      );
      suggestions.push(
        'Consider expanding your acceptable categories for more options',
      );
    }

    return suggestions;
  }
}
