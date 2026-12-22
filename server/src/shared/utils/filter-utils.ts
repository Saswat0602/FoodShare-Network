/**
 * Server-side filter building utilities to replace multiple if-else statements
 * Following best practices with object-based filter building instead of conditionals
 */

import { Prisma } from '@prisma/client';

// ===== FILTER BUILDERS =====
export interface FilterBuilder<T = any, R = any> {
  build: (filters: T) => R;
}

// ===== DONATION FILTER BUILDER =====
export class DonationFilterBuilder implements FilterBuilder {
  private static readonly CATEGORY_FILTERS = {
    FRUITS_VEGETABLES: 'FRUITS_VEGETABLES',
    DAIRY: 'DAIRY',
    MEAT_POULTRY: 'MEAT_POULTRY',
    BAKERY: 'BAKERY',
    PREPARED_FOODS: 'PREPARED_FOODS',
    BEVERAGES: 'BEVERAGES',
    SNACKS: 'SNACKS',
    OTHER: 'OTHER',
  } as const;

  private static readonly URGENCY_FILTERS = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    CRITICAL: 'CRITICAL',
  } as const;

  private static readonly STATUS_FILTERS = {
    ACTIVE: 'ACTIVE',
    CLAIMED: 'CLAIMED',
    PICKED_UP: 'PICKED_UP',
    COMPLETED: 'COMPLETED',
    EXPIRED: 'EXPIRED',
    CANCELLED: 'CANCELLED',
  } as const;

  build(filters: any): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};

    // Apply basic filters using mapping
    const basicFilters = this.buildBasicFilters(filters);
    Object.assign(where, basicFilters);

    // Apply advanced filters
    const advancedFilters = this.buildAdvancedFilters(filters);
    Object.assign(where, advancedFilters);

    // Apply location filters
    const locationFilters = this.buildLocationFilters(filters);
    Object.assign(where, locationFilters);

    // Apply time-based filters
    const timeFilters = this.buildTimeFilters(filters);
    Object.assign(where, timeFilters);

    return where;
  }

  private buildBasicFilters(filters: any): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};

    // Status filter
    if (filters.status) {
      where.status = this.mapStatusFilter(filters.status);
    }

    // Category filter
    if (filters.category) {
      where.category = this.mapCategoryFilter(filters.category);
    }

    // Urgency filter
    if (filters.urgency) {
      where.urgency = this.mapUrgencyFilter(filters.urgency);
    }

    // Price filters
    if (filters.isFree !== undefined) {
      where.isFree = filters.isFree;
    }

    if (filters.minPrice !== undefined) {
      where.price = Object.assign(where.price || {}, { gte: filters.minPrice });
    }

    if (filters.maxPrice !== undefined) {
      where.price = Object.assign(where.price || {}, { lte: filters.maxPrice });
    }

    // Quantity filters
    if (filters.minQuantity !== undefined) {
      where.quantity = Object.assign(where.quantity || {}, {
        gte: filters.minQuantity,
      });
    }

    if (filters.maxQuantity !== undefined) {
      where.quantity = Object.assign(where.quantity || {}, {
        lte: filters.maxQuantity,
      });
    }

    return where;
  }

  private buildAdvancedFilters(filters: any): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};

    // Search filter
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Target recipients filter
    if (filters.targetRecipients && filters.targetRecipients.length > 0) {
      where.targetRecipients = {
        hasSome: filters.targetRecipients,
      };
    }

    // Dietary info filter
    if (filters.dietaryInfo && filters.dietaryInfo.length > 0) {
      where.dietaryInfo = {
        hasSome: filters.dietaryInfo,
      };
    }

    // Exclude allergens filter
    if (filters.excludeAllergens && filters.excludeAllergens.length > 0) {
      where.dietaryInfo = {
        not: {
          hasSome: filters.excludeAllergens,
        },
      } as any; // Type assertion for complex Prisma filter
    }

    // Refrigeration filter
    if (filters.requiresRefrigeration !== undefined) {
      where.requiresRefrigeration = filters.requiresRefrigeration;
    }

    // Transport filter
    if (filters.requiresTransport !== undefined) {
      where.requiresTransport = filters.requiresTransport;
    }

    return where;
  }

  private buildLocationFilters(filters: any): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};

    // Location-based filtering would be handled at the application level
    // since Prisma doesn't have built-in geospatial queries
    if (filters.latitude && filters.longitude && filters.radius) {
      // This would be handled by post-processing the results
      // to filter by distance
    }

    return where;
  }

  private buildTimeFilters(filters: any): Prisma.DonationWhereInput {
    const where: Prisma.DonationWhereInput = {};

    // Expiry status filter
    if (filters.expiryStatus) {
      const now = new Date();
      const expiryHours = filters.expiryHours || 24;

      switch (filters.expiryStatus) {
        case 'expired':
          where.availableUntil = { lt: now };
          break;
        case 'not_expired':
          where.availableUntil = { gt: now };
          break;
        case 'expiring_soon': {
          const expiryThreshold = new Date(
            now.getTime() + expiryHours * 60 * 60 * 1000,
          );
          where.availableUntil = {
            gt: now,
            lte: expiryThreshold,
          };
          break;
        }
      }
    }

    // Date range filters
    if (filters.startDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        gte: new Date(filters.startDate),
      });
    }

    if (filters.endDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        lte: new Date(filters.endDate),
      });
    }

    return where;
  }

  private mapStatusFilter(status: string | string[]): any {
    if (Array.isArray(status)) {
      return { in: status };
    }
    return status;
  }

  private mapCategoryFilter(category: string | string[]): any {
    if (Array.isArray(category)) {
      return { in: category };
    }
    return category;
  }

  private mapUrgencyFilter(urgency: string | string[]): any {
    if (Array.isArray(urgency)) {
      return { in: urgency };
    }
    return urgency;
  }
}

// ===== CLAIM FILTER BUILDER =====
export class ClaimFilterBuilder implements FilterBuilder {
  build(filters: any): Prisma.ClaimWhereInput {
    const where: Prisma.ClaimWhereInput = {};

    // Status filter
    if (filters.status) {
      where.status = Array.isArray(filters.status)
        ? { in: filters.status }
        : filters.status;
    }

    // Date range filters
    if (filters.startDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        gte: new Date(filters.startDate),
      });
    }

    if (filters.endDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        lte: new Date(filters.endDate),
      });
    }

    // User filters
    if (filters.claimantId) {
      where.claimantId = filters.claimantId;
    }

    if (filters.donorId) {
      where.donation = {
        donorId: filters.donorId,
      };
    }

    // Donation filters
    if (filters.donationId) {
      where.donationId = filters.donationId;
    }

    if (filters.category) {
      where.donation = {
        ...where.donation,
        category: Array.isArray(filters.category)
          ? { in: filters.category }
          : filters.category,
      };
    }

    return where;
  }
}

// ===== USER FILTER BUILDER =====
export class UserFilterBuilder implements FilterBuilder {
  build(filters: any): Prisma.UserWhereInput {
    const where: Prisma.UserWhereInput = {};

    // Role filter
    if (filters.role) {
      where.role = Array.isArray(filters.role)
        ? { in: filters.role }
        : filters.role;
    }

    // User type filter
    if (filters.userType) {
      where.userType = Array.isArray(filters.userType)
        ? { in: filters.userType }
        : filters.userType;
    }

    // Status filters
    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.isVerified !== undefined) {
      where.isVerified = filters.isVerified;
    }

    if (filters.deletedAt) {
      where.deletedAt = filters.deletedAt === 'deleted' ? { not: null } : null;
    }

    // Date range filters
    if (filters.startDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        gte: new Date(filters.startDate),
      });
    }

    if (filters.endDate) {
      where.createdAt = Object.assign(where.createdAt || {}, {
        lte: new Date(filters.endDate),
      });
    }

    // Search filter
    if (filters.search) {
      where.OR = [
        { email: { contains: filters.search, mode: 'insensitive' } },
        {
          profile: {
            firstName: { contains: filters.search, mode: 'insensitive' },
          },
        },
        {
          profile: {
            lastName: { contains: filters.search, mode: 'insensitive' },
          },
        },
      ];
    }

    return where;
  }
}

// ===== PICKUP FILTER BUILDER =====
export class PickupFilterBuilder implements FilterBuilder {
  build(filters: any): Prisma.PickupAssignmentWhereInput {
    const where: Prisma.PickupAssignmentWhereInput = {};

    // Status filter
    if (filters.status) {
      where.status = Array.isArray(filters.status)
        ? { in: filters.status }
        : filters.status;
    }

    // Date range filters
    if (filters.startDate) {
      where.assignedAt = Object.assign(where.assignedAt || {}, {
        gte: new Date(filters.startDate),
      });
    }

    if (filters.endDate) {
      where.assignedAt = Object.assign(where.assignedAt || {}, {
        lte: new Date(filters.endDate),
      });
    }

    // User filters
    if (filters.volunteerId) {
      where.volunteerId = filters.volunteerId;
    }

    if (filters.claimantId) {
      where.claim = {
        claimantId: filters.claimantId,
      };
    }

    return where;
  }
}

// ===== FILTER BUILDER FACTORY =====
export class FilterBuilderFactory {
  private static builders = {
    donation: new DonationFilterBuilder(),
    claim: new ClaimFilterBuilder(),
    user: new UserFilterBuilder(),
    pickup: new PickupFilterBuilder(),
  } as const;

  static getBuilder<T extends keyof typeof FilterBuilderFactory.builders>(
    type: T,
  ): (typeof FilterBuilderFactory.builders)[T] {
    return this.builders[type];
  }

  static buildDonationFilters(filters: any): Prisma.DonationWhereInput {
    return this.builders.donation.build(filters);
  }

  static buildClaimFilters(filters: any): Prisma.ClaimWhereInput {
    return this.builders.claim.build(filters);
  }

  static buildUserFilters(filters: any): Prisma.UserWhereInput {
    return this.builders.user.build(filters);
  }

  static buildPickupFilters(filters: any): Prisma.PickupAssignmentWhereInput {
    return this.builders.pickup.build(filters);
  }
}

// ===== ORDER BY BUILDER =====
export class OrderByBuilder {
  private static readonly SORT_OPTIONS = {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    publishedAt: 'publishedAt',
    expiryDate: 'availableUntil',
    urgency: 'urgency',
    price: 'price',
    quantity: 'quantity',
    title: 'title',
  } as const;

  static build(sortBy?: string, sortOrder: 'asc' | 'desc' = 'desc'): any {
    if (
      !sortBy ||
      !this.SORT_OPTIONS[sortBy as keyof typeof this.SORT_OPTIONS]
    ) {
      return { createdAt: 'desc' };
    }

    return {
      [this.SORT_OPTIONS[sortBy as keyof typeof this.SORT_OPTIONS]]: sortOrder,
    };
  }

  static buildMultiple(
    sorts: Array<{ field: string; order: 'asc' | 'desc' }>,
  ): any[] {
    return sorts.map((sort) => ({
      [this.SORT_OPTIONS[sort.field as keyof typeof this.SORT_OPTIONS] ||
      'createdAt']: sort.order,
    }));
  }
}

// ===== PAGINATION BUILDER =====
export class PaginationBuilder {
  static build(
    page?: number,
    limit?: number,
  ): { skip?: number; take?: number } {
    if (!page || !limit) {
      return {};
    }

    return {
      skip: (page - 1) * limit,
      take: limit,
    };
  }

  static buildCursor(
    cursor?: string,
    limit?: number,
  ): { cursor?: { id: string }; take?: number } {
    if (!cursor) {
      return { take: limit };
    }

    return {
      cursor: { id: cursor },
      take: limit,
    };
  }
}

// ===== QUERY OPTIONS BUILDER =====
export class QueryOptionsBuilder {
  static build<T>(
    where: T,
    orderBy?: any,
    pagination?:
      | { skip?: number; take?: number }
      | { cursor?: { id: string }; take?: number },
    include?: any,
  ): any {
    const options: any = { where };

    if (orderBy) {
      options.orderBy = orderBy;
    }

    if (pagination) {
      Object.assign(options, pagination);
    }

    if (include) {
      options.include = include;
    }

    return options;
  }
}
