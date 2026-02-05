import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { SearchFiltersDto } from './dto/search-filters.dto';
import { GlobalSearchDto } from './dto/global-search.dto';
import { FoodCategory, DonationStatus, UserRole } from '@prisma/client';
import { Prisma } from '@prisma/client';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchDonations(searchFilters: SearchFiltersDto) {
    const {
      query,
      category,
      urgency,
      latitude,
      longitude,
      radius = 10,
      page = 1,
      limit = 20,
      sortBy = 'distance',
      sortOrder = 'asc',
      minQuantity,
      maxQuantity,
      requiresTransport,
      requiresRefrigeration,
      dietaryInfo,
      allergens,
      availableFrom,
      availableUntil,
    } = searchFilters;

    const offset = (page - 1) * limit;

    // Build search conditions
    const searchConditions: string[] = [];
    if (query) {
      searchConditions.push(
        `(d.title ILIKE '%${query}%' OR d.description ILIKE '%${query}%' OR d.subcategory ILIKE '%${query}%')`,
      );
    }

    if (category && category.length > 0) {
      searchConditions.push(
        `d.category = ANY(ARRAY[${category.map((c) => `'${c}'`).join(',')}])`,
      );
    }

    if (urgency && urgency.length > 0) {
      searchConditions.push(
        `d.urgency = ANY(ARRAY[${urgency.map((u) => `'${u}'`).join(',')}])`,
      );
    }

    if (minQuantity !== undefined) {
      searchConditions.push(`d.quantity >= ${minQuantity}`);
    }

    if (maxQuantity !== undefined) {
      searchConditions.push(`d.quantity <= ${maxQuantity}`);
    }

    if (requiresTransport !== undefined) {
      searchConditions.push(`d.requires_transport = ${requiresTransport}`);
    }

    if (requiresRefrigeration !== undefined) {
      searchConditions.push(
        `d.requires_refrigeration = ${requiresRefrigeration}`,
      );
    }

    if (dietaryInfo && dietaryInfo.length > 0) {
      searchConditions.push(
        `d.dietary_info && ARRAY[${dietaryInfo.map((d) => `'${d}'`).join(',')}]`,
      );
    }

    if (allergens && allergens.length > 0) {
      searchConditions.push(
        `NOT (d.allergens && ARRAY[${allergens.map((a) => `'${a}'`).join(',')}])`,
      );
    }

    if (availableFrom) {
      searchConditions.push(`d.available_from >= '${availableFrom}'`);
    }

    if (availableUntil) {
      searchConditions.push(`d.available_until <= '${availableUntil}'`);
    }

    const whereClause =
      searchConditions.length > 0
        ? `AND ${searchConditions.join(' AND ')}`
        : '';

    // Use Prisma findMany instead of raw SQL to avoid column name issues
    const donations = await this.prisma.donation.findMany({
      where: {
        status: 'ACTIVE',
        availableUntil: {
          gt: new Date(),
        },
        ...(query && {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        }),
      },
      include: {
        donor: {
          include: {
            profile: true,
          },
        },
        address: true,
      },
      orderBy: {
        createdAt: sortOrder === 'desc' ? 'desc' : 'asc',
      },
      take: limit,
      skip: offset,
    });

    // Get total count for pagination
    const totalCount = await this.prisma.donation.count({
      where: {
        status: 'ACTIVE',
        availableUntil: {
          gt: new Date(),
        },
        ...(query && {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        }),
      },
    });

    return {
      donations,
      pagination: {
        page,
        limit,
        total: Number((totalCount as any)[0]?.count || 0),
        totalPages: Math.ceil(
          Number((totalCount as any)[0]?.count || 0) / limit,
        ),
      },
    };
  }

  async searchUsers(searchFilters: {
    query?: string;
    role?: string;
    userType?: string;
    latitude?: number;
    longitude?: number;
    radius?: number;
    page?: number;
    limit?: number;
  }) {
    const {
      query,
      role,
      userType,
      latitude,
      longitude,
      radius = 50,
      page = 1,
      limit = 20,
    } = searchFilters;
    const offset = (page - 1) * limit;

    const whereClause: any = {
      isActive: true,
    };

    if (role) {
      whereClause.role = role;
    }

    if (userType) {
      whereClause.userType = userType;
    }

    if (query) {
      whereClause.OR = [
        { email: { contains: query, mode: 'insensitive' } },
        {
          profile: {
            OR: [
              { firstName: { contains: query, mode: 'insensitive' } },
              { lastName: { contains: query, mode: 'insensitive' } },
              { displayName: { contains: query, mode: 'insensitive' } },
              { organizationName: { contains: query, mode: 'insensitive' } },
              { bio: { contains: query, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const users = await this.prisma.user.findMany({
      where: whereClause,
      include: {
        profile: true,
        addresses: {
          where: { isDefault: true },
          take: 1,
        },
      },
      orderBy: [
        { profile: { averageRating: 'desc' } },
        { profile: { totalDonations: 'desc' } },
      ],
      take: limit,
      skip: offset,
    });

    const totalCount = await this.prisma.user.count({
      where: whereClause,
    });

    return {
      users,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async searchClaims(searchFilters: {
    status?: string;
    claimantId?: string;
    donorId?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, claimantId, donorId, page = 1, limit = 20 } = searchFilters;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (status) {
      whereClause.status = status;
    }

    if (claimantId) {
      whereClause.claimantId = claimantId;
    }

    if (donorId) {
      whereClause.donation = { donorId };
    }

    const [claims, total] = await Promise.all([
      this.prisma.claim.findMany({
        where: whereClause,
        include: {
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
              quantity: true,
              unit: true,
              donor: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                      displayName: true,
                      avatar: true,
                    },
                  },
                },
              },
            },
          },
          claimant: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.claim.count({ where: whereClause }),
    ]);

    return {
      claims,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSearchSuggestions(
    query: string,
    type: 'donations' | 'users' = 'donations',
  ) {
    if (type === 'donations') {
      const suggestions = await this.prisma.donation.findMany({
        where: {
          status: 'ACTIVE',
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { subcategory: { contains: query, mode: 'insensitive' } },
          ],
        },
        select: {
          title: true,
          category: true,
          subcategory: true,
        },
        distinct: ['title'],
        take: 10,
      });

      return suggestions;
    } else {
      const suggestions = await this.prisma.user.findMany({
        where: {
          isActive: true,
          profile: {
            OR: [
              { firstName: { contains: query, mode: 'insensitive' } },
              { lastName: { contains: query, mode: 'insensitive' } },
              { displayName: { contains: query, mode: 'insensitive' } },
              { organizationName: { contains: query, mode: 'insensitive' } },
            ],
          },
        },
        select: {
          profile: {
            select: {
              firstName: true,
              lastName: true,
              displayName: true,
              organizationName: true,
            },
          },
        },
        take: 10,
      });

      return suggestions.map((s) => s.profile);
    }
  }

  async getPopularSearches() {
    // This would typically use a search analytics table
    // For now, returning common search terms
    return [
      'fresh vegetables',
      'bread',
      'canned food',
      'dairy products',
      'fruits',
      'meat',
      'pasta',
      'rice',
      'snacks',
      'beverages',
    ];
  }

  async saveSearch(userId: string, searchQuery: any) {
    return this.prisma.savedSearch.create({
      data: {
        userId,
        name: searchQuery.name || 'Saved Search',
        searchQuery,
      },
    });
  }

  async getSavedSearches(userId: string) {
    return this.prisma.savedSearch.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteSavedSearch(searchId: string, userId: string) {
    return this.prisma.savedSearch.update({
      where: { id: searchId, userId },
      data: { isActive: false },
    });
  }

  async getSearchAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // This would typically query a search analytics table
    // For now, returning mock data
    return {
      totalSearches: 1500,
      uniqueUsers: 450,
      averageResultsPerSearch: 12.5,
      mostSearchedTerms: [
        { term: 'vegetables', count: 120 },
        { term: 'bread', count: 95 },
        { term: 'canned food', count: 87 },
        { term: 'dairy', count: 76 },
        { term: 'fruits', count: 65 },
      ],
      searchTrends: [
        { date: '2024-01-01', searches: 45 },
        { date: '2024-01-02', searches: 52 },
        { date: '2024-01-03', searches: 48 },
        // ... more data points
      ],
    };
  }

  async globalSearch(searchDto: GlobalSearchDto) {
    const {
      query,
      types = ['donations', 'users', 'claims'],
      page = 1,
      limit = 10,
    } = searchDto;
    const offset = (page - 1) * limit;

    const results: any = {
      query,
      totalResults: 0,
      results: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };

    // Search donations
    if (types.includes('donations')) {
      const donations = await this.prisma.donation.findMany({
        where: {
          status: 'ACTIVE',
          availableUntil: {
            gt: new Date(),
          },
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { subcategory: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          donor: {
            include: {
              profile: true,
            },
          },
          address: true,
          images: true,
        },
        take: Math.ceil(limit / 3), // Distribute results across entity types
        skip: Math.floor(offset / 3),
        orderBy: { createdAt: 'desc' },
      });

      const donationCount = await this.prisma.donation.count({
        where: {
          status: 'ACTIVE',
          availableUntil: {
            gt: new Date(),
          },
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { subcategory: { contains: query, mode: 'insensitive' } },
          ],
        },
      });

      results.results.push(
        ...donations.map((donation) => ({
          type: 'donation',
          id: donation.id,
          title: donation.title,
          description: donation.description,
          category: donation.category,
          quantity: donation.quantity,
          unit: donation.unit,
          status: donation.status,
          createdAt: donation.createdAt,
          donor: donation.donor,
          address: donation.address,
          image: donation.images?.[0]?.imageUrl,
        })),
      );
      results.totalResults += donationCount;
    }

    // Search users
    if (types.includes('users')) {
      const users = await this.prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { email: { contains: query, mode: 'insensitive' } },
            {
              profile: {
                OR: [
                  { firstName: { contains: query, mode: 'insensitive' } },
                  { lastName: { contains: query, mode: 'insensitive' } },
                  { displayName: { contains: query, mode: 'insensitive' } },
                  {
                    organizationName: { contains: query, mode: 'insensitive' },
                  },
                  { bio: { contains: query, mode: 'insensitive' } },
                ],
              },
            },
          ],
        },
        include: {
          profile: true,
          addresses: {
            where: { isDefault: true },
            take: 1,
          },
        },
        take: Math.ceil(limit / 3),
        skip: Math.floor(offset / 3),
        orderBy: [
          { profile: { averageRating: 'desc' } },
          { profile: { totalDonations: 'desc' } },
        ],
      });

      const userCount = await this.prisma.user.count({
        where: {
          isActive: true,
          OR: [
            { email: { contains: query, mode: 'insensitive' } },
            {
              profile: {
                OR: [
                  { firstName: { contains: query, mode: 'insensitive' } },
                  { lastName: { contains: query, mode: 'insensitive' } },
                  { displayName: { contains: query, mode: 'insensitive' } },
                  {
                    organizationName: { contains: query, mode: 'insensitive' },
                  },
                  { bio: { contains: query, mode: 'insensitive' } },
                ],
              },
            },
          ],
        },
      });

      results.results.push(
        ...users.map((user) => ({
          type: 'user',
          id: user.id,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          profile: user.profile,
          addresses: user.addresses,
          createdAt: user.createdAt,
        })),
      );
      results.totalResults += userCount;
    }

    // Search claims
    if (types.includes('claims')) {
      const claims = await this.prisma.claim.findMany({
        where: {
          OR: [
            {
              donation: {
                OR: [
                  { title: { contains: query, mode: 'insensitive' } },
                  { description: { contains: query, mode: 'insensitive' } },
                ],
              },
            },
            {
              claimant: {
                OR: [
                  { email: { contains: query, mode: 'insensitive' } },
                  {
                    profile: {
                      OR: [
                        { firstName: { contains: query, mode: 'insensitive' } },
                        { lastName: { contains: query, mode: 'insensitive' } },
                        {
                          displayName: { contains: query, mode: 'insensitive' },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
              category: true,
              quantity: true,
              unit: true,
              donor: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                      displayName: true,
                      avatar: true,
                    },
                  },
                },
              },
            },
          },
          claimant: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
        },
        take: Math.ceil(limit / 3),
        skip: Math.floor(offset / 3),
        orderBy: { createdAt: 'desc' },
      });

      const claimCount = await this.prisma.claim.count({
        where: {
          OR: [
            {
              donation: {
                OR: [
                  { title: { contains: query, mode: 'insensitive' } },
                  { description: { contains: query, mode: 'insensitive' } },
                ],
              },
            },
            {
              claimant: {
                OR: [
                  { email: { contains: query, mode: 'insensitive' } },
                  {
                    profile: {
                      OR: [
                        { firstName: { contains: query, mode: 'insensitive' } },
                        { lastName: { contains: query, mode: 'insensitive' } },
                        {
                          displayName: { contains: query, mode: 'insensitive' },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      });

      results.results.push(
        ...claims.map((claim) => ({
          type: 'claim',
          id: claim.id,
          status: claim.status,
          message: claim.requirements || '',
          createdAt: claim.createdAt,
          donation: claim.donation,
          claimant: claim.claimant,
        })),
      );
      results.totalResults += claimCount;
    }

    // Sort results by relevance (simple implementation)
    results.results.sort((a: any, b: any) => {
      const aRelevance = this.calculateRelevance(a, query);
      const bRelevance = this.calculateRelevance(b, query);
      return bRelevance - aRelevance;
    });

    // Apply pagination to final results
    const startIndex = offset;
    const endIndex = startIndex + limit;
    results.results = results.results.slice(startIndex, endIndex);

    results.pagination = {
      page,
      limit,
      total: results.totalResults,
      totalPages: Math.ceil(results.totalResults / limit),
    };

    return results;
  }

  private calculateRelevance(item: any, query: string): number {
    const queryLower = query.toLowerCase();
    let score = 0;

    if (item.type === 'donation') {
      if (item.title?.toLowerCase().includes(queryLower)) score += 10;
      if (item.description?.toLowerCase().includes(queryLower)) score += 5;
      if (item.category?.toLowerCase().includes(queryLower)) score += 3;
    } else if (item.type === 'user') {
      if (item.email?.toLowerCase().includes(queryLower)) score += 8;
      if (item.profile?.displayName?.toLowerCase().includes(queryLower))
        score += 10;
      if (item.profile?.firstName?.toLowerCase().includes(queryLower))
        score += 7;
      if (item.profile?.lastName?.toLowerCase().includes(queryLower))
        score += 7;
      if (item.profile?.organizationName?.toLowerCase().includes(queryLower))
        score += 6;
    } else if (item.type === 'claim') {
      if (item.donation?.title?.toLowerCase().includes(queryLower)) score += 8;
      if (item.claimant?.email?.toLowerCase().includes(queryLower)) score += 6;
      if (
        item.claimant?.profile?.displayName?.toLowerCase().includes(queryLower)
      )
        score += 7;
    }

    return score;
  }
}
