import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { DonationFiltersDto } from '../dto/donation-filters.dto';
import { DonationHelper } from '../helpers/donation.helper';
import {
  FilterBuilderFactory,
  OrderByBuilder,
  PaginationBuilder,
} from '../../../shared/utils/filter-utils';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  /**
   * Find nearby donations with filters
   */
  async findNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFiltersDto = {},
    userId?: string,
  ) {
    const {
      cursor,
      limit = 10,
      page,
      sortBy = 'distance',
      sortOrder = 'asc',
    } = filters;

    // Ensure limit is a number
    const numericLimit = parseInt(String(limit), 10);

    // Build comprehensive where conditions using filter utilities
    const where = FilterBuilderFactory.buildDonationFilters(filters);

    // Add excludeClaimed filter if specified and user is authenticated
    if (filters.excludeClaimed && userId) {
      where.claims = {
        none: {
          claimantId: userId,
          status: {
            in: ['PENDING', 'CONFIRMED', 'SCHEDULED'],
          },
        },
      };
    }

    // Add cursor condition for pagination
    if (cursor) {
      where.id = { lt: cursor };
    }

    // Get donations with donor addresses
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
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      take: numericLimit + 1, // Take one extra to check if there are more results
    });

    // Filter by distance and calculate relevance scores
    const nearbyDonations = donations
      .filter((donation) => {
        if (!donation.donor?.addresses?.[0]) return false;

        const distance = DonationHelper.calculateDistance(
          latitude,
          longitude,
          donation.donor.addresses[0].latitude,
          donation.donor.addresses[0].longitude,
        );

        return distance <= radius;
      })
      .map((donation) => {
        const distance = DonationHelper.calculateDistance(
          latitude,
          longitude,
          donation.donor.addresses[0].latitude,
          donation.donor.addresses[0].longitude,
        );

        return {
          ...donation,
          distance,
        };
      });

    // Sort by distance or other criteria
    if (sortBy === 'distance') {
      nearbyDonations.sort((a, b) =>
        sortOrder === 'asc' ? a.distance - b.distance : b.distance - a.distance,
      );
    } else {
      // Apply other sorting logic
      this.applySorting(nearbyDonations, sortBy, sortOrder);
    }

    // Check if there are more results
    const hasNextPage = nearbyDonations.length > numericLimit;
    if (hasNextPage) {
      nearbyDonations.pop(); // Remove the extra item
    }

    // Get next cursor
    const nextCursor = hasNextPage
      ? nearbyDonations[nearbyDonations.length - 1]?.id
      : null;

    // Get total count for legacy pagination
    let total = 0;
    let totalPages = 0;
    if (page && !cursor) {
      total = await this.prisma.donation.count({ where });
      totalPages = Math.ceil(total / numericLimit);
    }

    return {
      success: true,
      donations: nearbyDonations.map((donation) =>
        DonationHelper.formatDonationForPublic(donation),
      ),
      pagination: {
        ...(cursor
          ? {
              cursor: nextCursor,
              hasNextPage,
              limit: numericLimit,
            }
          : {
              page,
              limit: numericLimit,
              total,
              totalPages,
            }),
      },
      filters: {
        latitude,
        longitude,
        radius,
        ...filters,
      },
    };
  }

  /**
   * Get all donations with cursor-based pagination and comprehensive filtering
   */
  async getAllDonations(filters: DonationFiltersDto = {}, userId?: string) {
    const {
      cursor,
      limit = 10,
      page,
      category,
      urgency,
      status = 'ACTIVE',
      maxPrice,
      minPrice,
      isFree,
      expiryStatus,
      expiryHours = 24,
      targetRecipients,
      dietaryInfo,
      excludeAllergens,
      excludeClaimed,
      search,
      sortBy = 'publishedAt',
      sortOrder = 'desc',
    } = filters;

    // Ensure limit is a number
    const numericLimit = parseInt(String(limit), 10);

    // Build comprehensive where conditions
    const where = this.buildWhereConditions({
      category,
      urgency,
      status,
      maxPrice,
      minPrice,
      isFree,
      expiryStatus,
      expiryHours,
      targetRecipients,
      dietaryInfo,
      excludeAllergens,
      search,
    });

    // Add excludeClaimed filter if specified and user is authenticated
    if (excludeClaimed && userId) {
      where.claims = {
        none: {
          claimantId: userId,
          status: {
            in: ['PENDING', 'CONFIRMED', 'SCHEDULED'],
          },
        },
      };
    }

    // Add cursor condition for pagination
    if (cursor) {
      where.id = { lt: cursor };
    }

    // Build order by clause
    const orderBy = this.buildOrderByClause(sortBy, sortOrder);

    // Use cursor-based pagination if cursor is provided, otherwise use offset
    const queryOptions: any = {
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
      orderBy,
      take: numericLimit + 1, // Take one extra to check if there are more results
    };

    // Add skip for legacy pagination
    if (page && !cursor) {
      queryOptions.skip = (page - 1) * numericLimit;
      queryOptions.take = numericLimit; // Don't take extra for offset pagination
    }

    const donations = await this.prisma.donation.findMany(queryOptions);

    // Check if there are more results
    const hasNextPage = donations.length > numericLimit;
    if (hasNextPage) {
      donations.pop(); // Remove the extra item
    }

    // Get next cursor
    const nextCursor = hasNextPage ? donations[donations.length - 1]?.id : null;

    // Get total count for legacy pagination
    let total = 0;
    let totalPages = 0;
    if (page && !cursor) {
      total = await this.prisma.donation.count({ where });
      totalPages = Math.ceil(total / numericLimit);
    }

    return {
      success: true,
      donations: donations.map((donation) =>
        DonationHelper.formatDonationForPublic(donation),
      ),
      pagination: {
        ...(cursor
          ? {
              cursor: nextCursor,
              hasNextPage,
              limit: numericLimit,
            }
          : {
              page,
              limit: numericLimit,
              total,
              totalPages,
            }),
      },
      filters,
    };
  }

  /**
   * Build comprehensive where conditions for filtering
   */
  private buildWhereConditions(filters: {
    category?: any;
    urgency?: any;
    status?: any;
    maxPrice?: number;
    minPrice?: number;
    isFree?: boolean;
    expiryStatus?: string;
    expiryHours?: number;
    targetRecipients?: string[];
    dietaryInfo?: string[];
    excludeAllergens?: string[];
    search?: string;
  }) {
    const where: any = {
      publishedAt: { not: null },
    };

    // Status filter
    if (filters.status) {
      where.status = filters.status;
    }

    // Category filter
    if (filters.category) {
      if (Array.isArray(filters.category)) {
        where.category = { in: filters.category };
      } else {
        where.category = filters.category;
      }
    }

    // Urgency filter
    if (filters.urgency) {
      if (Array.isArray(filters.urgency)) {
        where.urgency = { in: filters.urgency };
      } else {
        where.urgency = filters.urgency;
      }
    }

    // Price filters
    if (filters.maxPrice !== undefined || filters.minPrice !== undefined) {
      where.price = {};
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
    }

    // Free/paid filter
    if (filters.isFree !== undefined) {
      where.isFree = filters.isFree;
    }

    // Expiry status filter
    if (filters.expiryStatus) {
      const now = new Date();
      switch (filters.expiryStatus) {
        case 'expired':
          where.expiryDate = { lt: now };
          break;
        case 'not_expired':
          where.expiryDate = { gte: now };
          break;
        case 'expiring_soon':
          const expiryHours = filters.expiryHours || 24; // Default to 24 hours
          const expiryThreshold = new Date(
            now.getTime() + expiryHours * 60 * 60 * 1000,
          );
          where.expiryDate = { gte: now, lte: expiryThreshold };
          break;
      }
    }

    // Target recipients filter
    if (filters.targetRecipients && filters.targetRecipients.length > 0) {
      where.targetRecipients = { hasSome: filters.targetRecipients };
    }

    // Dietary info filter
    if (filters.dietaryInfo && filters.dietaryInfo.length > 0) {
      where.dietaryInfo = { hasSome: filters.dietaryInfo };
    }

    // Exclude allergens filter
    if (filters.excludeAllergens && filters.excludeAllergens.length > 0) {
      where.allergens = { not: { hasSome: filters.excludeAllergens } };
    }

    // Search filter
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  /**
   * Build order by clause for sorting
   */
  private buildOrderByClause(sortBy: string, sortOrder: 'asc' | 'desc') {
    const orderBy: any[] = [];

    switch (sortBy) {
      case 'createdAt':
        orderBy.push({ createdAt: sortOrder });
        break;
      case 'publishedAt':
        orderBy.push({ publishedAt: sortOrder });
        break;
      case 'expiryDate':
        orderBy.push({ expiryDate: sortOrder });
        break;
      case 'urgency':
        // Map urgency to numbers for proper sorting
        const urgencyOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        orderBy.push({ urgency: sortOrder });
        break;
      case 'distance':
        // Distance sorting is handled in the application layer
        orderBy.push({ publishedAt: 'desc' });
        break;
      default:
        orderBy.push({ publishedAt: 'desc' });
    }

    // Add secondary sort by ID for consistent pagination
    orderBy.push({ id: 'desc' });

    return orderBy;
  }

  /**
   * Apply sorting to donations array
   */
  private applySorting(
    donations: any[],
    sortBy: string,
    sortOrder: 'asc' | 'desc',
  ) {
    donations.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortBy) {
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        case 'publishedAt':
          aValue = new Date(a.publishedAt).getTime();
          bValue = new Date(b.publishedAt).getTime();
          break;
        case 'expiryDate':
          aValue = new Date(a.expiryDate).getTime();
          bValue = new Date(b.expiryDate).getTime();
          break;
        case 'urgency':
          const urgencyOrder: Record<string, number> = {
            HIGH: 3,
            MEDIUM: 2,
            LOW: 1,
          };
          aValue = urgencyOrder[a.urgency] || 0;
          bValue = urgencyOrder[b.urgency] || 0;
          break;
        default:
          aValue = new Date(a.publishedAt).getTime();
          bValue = new Date(b.publishedAt).getTime();
      }

      if (sortOrder === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });
  }

  /**
   * Search donations with text query
   */
  async searchDonations(
    query: string,
    filters: DonationFiltersDto = {},
    page: number = 1,
    limit: number = 20,
  ) {
    // Ensure limit is a number
    const numericLimit = parseInt(String(limit), 10);
    const skip = (page - 1) * numericLimit;
    const searchTerms = query
      .toLowerCase()
      .split(' ')
      .filter((term) => term.length > 0);

    const where: any = {
      status: 'ACTIVE',
      publishedAt: { not: null },
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { category: { contains: query, mode: 'insensitive' } },
        { subcategory: { contains: query, mode: 'insensitive' } },
      ],
    };

    // Apply additional filters
    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.urgency) {
      where.urgency = filters.urgency;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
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
        skip,
        take: numericLimit,
      }),
      this.prisma.donation.count({ where }),
    ]);

    return {
      donations,
      pagination: {
        page,
        limit: numericLimit,
        total,
        totalPages: Math.ceil(total / numericLimit),
      },
      searchQuery: query,
    };
  }
}
