import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { DonationFiltersDto } from '../dto/donation-filters.dto';
import { DonationHelper } from '../helpers/donation.helper';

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
    filters: DonationFiltersDto = {}
  ) {
    const {
      category,
      urgency,
      maxPrice,
      status = 'ACTIVE',
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    // Build base where conditions
    const where: any = {
      status,
      publishedAt: { not: null },
    };

    if (category) {
      where.category = category;
    }

    if (urgency) {
      where.urgency = urgency;
    }

    if (maxPrice !== undefined) {
      where.price = { lte: maxPrice };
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
      orderBy: [
        { urgency: 'desc' },
        { publishedAt: 'desc' },
      ],
      skip,
      take: limit,
    });

    // Filter by distance and calculate relevance scores
    const nearbyDonations = donations
      .filter((donation) => {
        if (!donation.donor?.addresses?.[0]) return false;

        const distance = DonationHelper.calculateDistance(
          latitude,
          longitude,
          donation.donor.addresses[0].latitude,
          donation.donor.addresses[0].longitude
        );

        return distance <= radius;
      })
      .map((donation) => {
        const distance = DonationHelper.calculateDistance(
          latitude,
          longitude,
          donation.donor!.addresses[0].latitude,
          donation.donor!.addresses[0].longitude
        );

        return {
          ...donation,
          distance,
        };
      })
      .sort((a, b) => a.distance - b.distance);

    // Get total count for pagination
    const total = await this.prisma.donation.count({ where });

    return {
      donations: nearbyDonations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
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
   * Get all donations without distance filtering
   */
  async getAllDonations(filters: DonationFiltersDto = {}) {
    const {
      category,
      urgency,
      maxPrice,
      status = 'ACTIVE',
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    // Build base where conditions
    const where: any = {
      status,
      publishedAt: { not: null },
    };

    if (category) {
      where.category = category;
    }

    if (urgency) {
      where.urgency = urgency;
    }

    if (maxPrice !== undefined) {
      where.price = { lte: maxPrice };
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
      orderBy: [
        { urgency: 'desc' },
        { publishedAt: 'desc' },
      ],
      skip,
      take: limit,
    });

    // Get total count for pagination
    const total = await this.prisma.donation.count({ where });

    return {
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      filters,
    };
  }

  /**
   * Search donations with text query
   */
  async searchDonations(
    query: string,
    filters: DonationFiltersDto = {},
    page: number = 1,
    limit: number = 20
  ) {
    const skip = (page - 1) * limit;
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);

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
        orderBy: [
          { urgency: 'desc' },
          { publishedAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      this.prisma.donation.count({ where }),
    ]);

    return {
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      searchQuery: query,
    };
  }
} 