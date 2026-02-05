import { Donation, User, DonationStatus, FoodCategory } from '@prisma/client';
import {
  mapDonationStatus,
  mapUrgencyLevel,
  mapCategory,
} from '../../../shared/utils/status-mappers';
import { ImpactCalculator } from '../../../shared/utils/analytics-utils';

export interface RelevanceScore {
  score: number;
  factors: {
    distance: number;
    category: number;
    urgency: number;
    dietary: number;
    timing: number;
  };
}

export interface DonationStats {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalClaims: number;
  averageRating: number;
  totalImpact: {
    peopleFed: number;
    carbonSaved: number;
    moneySaved: number;
  };
}

export class DonationHelper {
  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Calculate relevance score for donation matching
   */
  static calculateRelevanceScore(
    donation: Donation & { donor?: User & { addresses?: any[] } },
    user: User & { addresses?: any[] },
    preferences: any,
  ): RelevanceScore {
    let totalScore = 0;
    const factors = {
      distance: 0,
      category: 0,
      urgency: 0,
      dietary: 0,
      timing: 0,
    };

    // Distance factor (0-25 points)
    if (user.addresses?.[0] && donation.donor?.addresses?.[0]) {
      const distance = this.calculateDistance(
        user.addresses[0].latitude,
        user.addresses[0].longitude,
        donation.donor.addresses[0].latitude,
        donation.donor.addresses[0].longitude,
      );
      factors.distance = Math.max(0, 25 - distance * 2); // 25 points for 0km, 0 points for 12.5km+
    }

    // Category preference (0-20 points)
    if (preferences?.preferredCategories?.includes(donation.category)) {
      factors.category = 20;
    } else if (preferences?.acceptableCategories?.includes(donation.category)) {
      factors.category = 10;
    }

    // Urgency factor (0-20 points) - using status mapper
    const urgencyInfo = mapUrgencyLevel(donation.urgency);
    factors.urgency = urgencyInfo.priority * 5; // Convert priority to 0-20 scale

    // Dietary compatibility (0-20 points)
    if (preferences?.dietaryRestrictions) {
      const hasAllergen = preferences.dietaryRestrictions.some(
        (restriction: string) => donation.allergens?.includes(restriction),
      );
      if (!hasAllergen) {
        factors.dietary = 20;
      }
    } else {
      factors.dietary = 20;
    }

    // Timing factor (0-15 points)
    const now = new Date();
    const expiryDate = new Date(donation.expiryDate || new Date());
    const daysUntilExpiry = Math.ceil(
      (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysUntilExpiry <= 1) {
      factors.timing = 15;
    } else if (daysUntilExpiry <= 3) {
      factors.timing = 12;
    } else if (daysUntilExpiry <= 7) {
      factors.timing = 8;
    } else {
      factors.timing = 5;
    }

    totalScore = Object.values(factors).reduce(
      (sum, factor) => sum + factor,
      0,
    );

    return {
      score: totalScore,
      factors,
    };
  }

  /**
   * Get target recipients for user type
   */
  static getTargetRecipientsForUserType(userType: string): string[] {
    const recipientMap: { [key: string]: string[] } = {
      individual: ['individuals', 'families', 'students', 'elderly'],
      family: ['families', 'individuals'],
      organization: ['charities', 'shelters', 'community-centers', 'schools'],
      charity: ['charities', 'shelters', 'community-centers'],
      shelter: ['shelters', 'charities'],
      school: ['schools', 'students', 'families'],
      restaurant: ['charities', 'shelters', 'community-centers'],
      grocery: ['charities', 'shelters', 'community-centers'],
    };

    return recipientMap[userType] || ['individuals', 'families'];
  }

  /**
   * Calculate donation statistics
   */
  static calculateDonationStats(
    donations: any[],
    claims: any[],
  ): DonationStats {
    const totalDonations = donations.length;
    const activeDonations = donations.filter(
      (d) => d.status === 'ACTIVE',
    ).length;
    const completedDonations = donations.filter(
      (d) => d.status === 'COMPLETED',
    ).length;
    const totalClaims = claims.length;

    const averageRating =
      donations.length > 0
        ? donations.reduce((sum, d) => sum + (d.averageRating || 0), 0) /
          donations.length
        : 0;

    const totalImpact = {
      peopleFed: claims.reduce((sum, c) => sum + (c.estimatedServings || 0), 0),
      carbonSaved: donations.reduce((sum, d) => sum + (d.carbonSaved || 0), 0),
      moneySaved: claims.reduce((sum, c) => sum + (c.moneySaved || 0), 0),
    };

    return {
      totalDonations,
      activeDonations,
      completedDonations,
      totalClaims,
      averageRating,
      totalImpact,
    };
  }

  /**
   * Validate donation data
   */
  static validateDonationData(data: any): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!data.title || data.title.trim().length < 3) {
      errors.push('Title must be at least 3 characters long');
    }

    if (!data.description || data.description.trim().length < 10) {
      errors.push('Description must be at least 10 characters long');
    }

    if (!data.category) {
      errors.push('Category is required');
    }

    if (!data.quantity || data.quantity <= 0) {
      errors.push('Quantity must be greater than 0');
    }

    if (!data.unit) {
      errors.push('Unit is required');
    }

    if (!data.expiryDate) {
      errors.push('Expiry date is required');
    } else {
      const expiryDate = new Date(data.expiryDate);
      const now = new Date();
      if (expiryDate <= now) {
        errors.push('Expiry date must be in the future');
      }
    }

    if (data.availableFrom && data.availableUntil) {
      const fromDate = new Date(data.availableFrom);
      const untilDate = new Date(data.availableUntil);
      if (fromDate >= untilDate) {
        errors.push('Available until date must be after available from date');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Format donation for public view
   */
  static formatDonationForPublic(donation: any) {
    return {
      id: donation.id,
      title: donation.title,
      description: donation.description,
      category: donation.category,
      subcategory: donation.subcategory,
      quantity: donation.quantity,
      unit: donation.unit,
      estimatedServings: donation.estimatedServings,
      expiryDate: donation.expiryDate,
      bestBefore: donation.bestBefore,
      harvestDate: donation.harvestDate,
      freshness: donation.freshness,
      allergens: donation.allergens,
      dietaryInfo: donation.dietaryInfo,
      urgency: donation.urgency,
      requiresTransport: donation.requiresTransport,
      requiresRefrigeration: donation.requiresRefrigeration,
      specialRequirements: donation.specialRequirements,
      isFree: donation.isFree,
      price: donation.price,
      currency: donation.currency,
      negotiable: donation.negotiable,
      targetRecipients: donation.targetRecipients,
      priorityRecipients: donation.priorityRecipients,
      status: donation.status,
      publishedAt: donation.publishedAt,
      createdAt: donation.createdAt,
      updatedAt: donation.updatedAt,
      images: donation.images,
      donor: {
        id: donation.donor?.id,
        profile: donation.donor?.profile,
        rating: donation.donor?.rating,
        reviewCount: donation.donor?.reviewCount,
        isVerified: donation.donor?.isVerified,
      },
      claims: donation.claims?.map((claim: any) => ({
        id: claim.id,
        status: claim.status,
        createdAt: claim.createdAt,
        claimant: {
          id: claim.claimant?.id,
          profile: claim.claimant?.profile,
        },
      })),
    };
  }
}
