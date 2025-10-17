import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class SmartMatchingService {
  constructor(private prisma: PrismaService) {}

  async getSmartMatches(userId: string, preferences: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Build query for matching donations
    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
    };

    // Apply dietary restrictions
    if (preferences?.dietaryRestrictions?.length > 0) {
      where.NOT = {
        allergens: { hasSome: preferences.dietaryRestrictions },
      };
    }

    // Apply category preferences
    if (preferences?.preferredCategories?.length > 0) {
      where.category = { in: preferences.preferredCategories };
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
      orderBy: [{ urgency: 'desc' }, { publishedAt: 'desc' }],
      take: 50,
    });

    // Calculate relevance scores and filter
    const scoredDonations = donations
      .map((donation) => {
        const relevanceScore = this.calculateRelevanceScore(
          donation,
          user,
          preferences,
        );
        return {
          ...donation,
          relevanceScore,
          matchQuality: this.getMatchQuality(relevanceScore.score),
        };
      })
      .filter((donation) => donation.relevanceScore.score > 30)
      .sort((a, b) => b.relevanceScore.score - a.relevanceScore.score)
      .slice(0, 20);

    return {
      matches: scoredDonations,
      userType: user.userType,
      preferences: {
        dietaryRestrictions: preferences?.dietaryRestrictions || [],
        preferredCategories: preferences?.preferredCategories || [],
        acceptableCategories: preferences?.acceptableCategories || [],
      },
      totalMatches: scoredDonations.length,
    };
  }

  async getPersonalizedRecommendations(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        preferences: true,
        dietaryPreferences: true,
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
          take: 10,
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Analyze user behavior patterns
    const behaviorPatterns = this.analyzeUserBehavior(user.claims);

    // Get recommendations based on patterns
    const recommendations = await this.getRecommendationsBasedOnBehavior(
      userId,
      behaviorPatterns,
    );

    return {
      recommendations,
      behaviorPatterns,
      userPreferences: user.preferences,
      dietaryPreferences: user.dietaryPreferences,
    };
  }

  private calculateRelevanceScore(donation: any, user: any, preferences: any) {
    let score = 0;
    const factors: Record<string, number> = {};

    // Distance factor (if user has location)
    if (user.addresses?.[0] && donation.donor.addresses?.[0]) {
      const distance = this.calculateDistance(
        user.addresses[0],
        donation.donor.addresses[0],
      );
      const distanceScore = Math.max(0, 100 - distance * 2);
      score += distanceScore * 0.3;
      factors['distance'] = distanceScore;
    }

    // Category preference factor
    if (preferences?.preferredCategories?.includes(donation.category)) {
      score += 25;
      factors['category'] = 25;
    } else if (preferences?.acceptableCategories?.includes(donation.category)) {
      score += 15;
      factors['category'] = 15;
    }

    // Urgency factor
    if (donation.urgency === 'HIGH') {
      score += 20;
      factors['urgency'] = 20;
    } else if (donation.urgency === 'MEDIUM') {
      score += 10;
      factors['urgency'] = 10;
    }

    // Freshness factor
    if (donation.freshness === 'EXCELLENT') {
      score += 15;
      factors['freshness'] = 15;
    } else if (donation.freshness === 'GOOD') {
      score += 10;
      factors['freshness'] = 10;
    }

    // Donor rating factor
    const donorRating = this.calculateAverageRating(donation.claims);
    if (donorRating > 4.5) {
      score += 15;
      factors['donorRating'] = 15;
    } else if (donorRating > 4.0) {
      score += 10;
      factors['donorRating'] = 10;
    }

    // Time factor (newer donations get higher scores)
    const hoursSincePublished =
      (Date.now() - donation.publishedAt.getTime()) / (1000 * 60 * 60);
    const timeScore = Math.max(0, 100 - hoursSincePublished * 2);
    score += timeScore * 0.1;
    factors['time'] = timeScore;

    return { score: Math.min(100, score), factors };
  }

  private getMatchQuality(
    score: number,
  ): 'excellent' | 'good' | 'fair' | 'poor' {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    return 'poor';
  }

  private calculateDistance(userAddress: any, donorAddress: any): number {
    // Simple distance calculation (you might want to use a proper geolocation library)
    const lat1 = userAddress.latitude;
    const lon1 = userAddress.longitude;
    const lat2 = donorAddress.latitude;
    const lon2 = donorAddress.longitude;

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

  private calculateAverageRating(claims: any[]): number {
    if (!claims.length) return 0;
    const totalRating = claims.reduce(
      (sum, claim) => sum + (claim.rating || 0),
      0,
    );
    return totalRating / claims.length;
  }

  private analyzeUserBehavior(claims: any[]) {
    const patterns = {
      preferredCategories: [] as string[],
      preferredDonors: [] as string[],
      averageQuantity: 0,
      claimFrequency: 0,
      timePreferences: [] as string[],
    };

    if (claims.length === 0) return patterns;

    // Analyze categories
    const categoryCount = {} as Record<string, number>;
    claims.forEach((claim) => {
      const category = claim.donation.category;
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    patterns.preferredCategories = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category);

    // Analyze donors
    const donorCount = {} as Record<string, number>;
    claims.forEach((claim) => {
      const donorId = claim.donation.donorId;
      donorCount[donorId] = (donorCount[donorId] || 0) + 1;
    });

    patterns.preferredDonors = Object.entries(donorCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([donorId]) => donorId);

    // Calculate average quantity
    const totalQuantity = claims.reduce(
      (sum, claim) => sum + (claim.quantity || 0),
      0,
    );
    patterns.averageQuantity = totalQuantity / claims.length;

    // Calculate claim frequency (claims per week)
    const firstClaim = claims[claims.length - 1];
    const lastClaim = claims[0];
    const weeksDiff =
      (lastClaim.createdAt - firstClaim.createdAt) / (1000 * 60 * 60 * 24 * 7);
    patterns.claimFrequency = claims.length / Math.max(1, weeksDiff);

    return patterns;
  }

  private async getRecommendationsBasedOnBehavior(
    userId: string,
    behaviorPatterns: any,
  ) {
    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
    };

    // Add category filter if user has preferences
    if (behaviorPatterns.preferredCategories.length > 0) {
      where.category = { in: behaviorPatterns.preferredCategories };
    }

    // Add donor filter if user has preferred donors
    if (behaviorPatterns.preferredDonors.length > 0) {
      where.donorId = { in: behaviorPatterns.preferredDonors };
    }

    const recommendations = await this.prisma.donation.findMany({
      where,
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
      orderBy: [{ urgency: 'desc' }, { publishedAt: 'desc' }],
      take: 10,
    });

    return recommendations;
  }
}
