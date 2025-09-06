import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { DonationHelper, RelevanceScore } from '../helpers/donation.helper';

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get smart matches for a user based on preferences
   */
  async getSmartMatches(userId: string, userType: string, preferences: any) {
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
      throw new Error('User not found');
    }

    // Get target recipients for user type
    const targetRecipients =
      DonationHelper.getTargetRecipientsForUserType(userType);

    // Build query for matching donations
    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
      OR: [
        { targetRecipients: { hasSome: targetRecipients } },
        { targetRecipients: { isEmpty: true } }, // Donations open to all
      ],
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
      take: 50, // Get more to filter and rank
    });

    // Calculate relevance scores and filter
    const scoredDonations = donations
      .map((donation) => {
        const relevanceScore = DonationHelper.calculateRelevanceScore(
          donation,
          user,
          preferences,
        );

        return {
          ...donation,
          relevanceScore,
        };
      })
      .filter((donation) => donation.relevanceScore.score > 30) // Minimum relevance threshold
      .sort((a, b) => b.relevanceScore.score - a.relevanceScore.score)
      .slice(0, 20); // Return top 20 matches

    return {
      matches: scoredDonations,
      userType,
      targetRecipients,
      preferences: {
        dietaryRestrictions: preferences?.dietaryRestrictions || [],
        preferredCategories: preferences?.preferredCategories || [],
        acceptableCategories: preferences?.acceptableCategories || [],
      },
    };
  }

  /**
   * Get personalized recommendations for a user
   */
  async getPersonalizedRecommendations(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: true,
        preferences: true,
        dietaryPreferences: true,
        claims: {
          include: {
            donation: {
              include: {
                donor: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Analyze user's claim history to understand preferences
    const claimHistory = user.claims || [];
    const preferredCategories = this.analyzeClaimHistory(claimHistory);
    const userType = user.userType || 'INDIVIDUAL';

    // Get recommendations based on history
    const recommendations = await this.getSmartMatches(userId, userType, {
      preferredCategories,
      dietaryRestrictions: user.dietaryPreferences?.allergens || [],
    });

    return {
      recommendations: recommendations.matches,
      insights: {
        preferredCategories,
        totalClaims: claimHistory.length,
        averageRating: this.calculateAverageRating(claimHistory),
        mostActiveDonors: this.getMostActiveDonors(claimHistory),
      },
    };
  }

  /**
   * Analyze claim history to determine preferences
   */
  private analyzeClaimHistory(claims: any[]): string[] {
    const categoryCount: { [key: string]: number } = {};

    claims.forEach((claim) => {
      const category = claim.donation?.category;
      if (category) {
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      }
    });

    // Return top 3 most claimed categories
    return Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category);
  }

  /**
   * Calculate average rating from claim history
   */
  private calculateAverageRating(claims: any[]): number {
    const ratedClaims = claims.filter((claim) => claim.rating);
    if (ratedClaims.length === 0) return 0;

    const totalRating = ratedClaims.reduce(
      (sum, claim) => sum + claim.rating,
      0,
    );
    return totalRating / ratedClaims.length;
  }

  /**
   * Get most active donors from claim history
   */
  private getMostActiveDonors(claims: any[]): string[] {
    const donorCount: { [key: string]: number } = {};

    claims.forEach((claim) => {
      const donorId = claim.donation?.donorId;
      if (donorId) {
        donorCount[donorId] = (donorCount[donorId] || 0) + 1;
      }
    });

    return Object.entries(donorCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([donorId]) => donorId);
  }
}
