import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { SearchFiltersDto } from './dto/search-filters.dto';
import { FoodCategory, DonationStatus, UserRole } from '@prisma/client';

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
        `(d.title ILIKE '%${query}%' OR d.description ILIKE '%${query}%' OR d.subcategory ILIKE '%${query}%')`
      );
    }

    if (category && category.length > 0) {
      searchConditions.push(`d.category = ANY(ARRAY[${category.map(c => `'${c}'`).join(',')}])`);
    }

    if (urgency && urgency.length > 0) {
      searchConditions.push(`d.urgency = ANY(ARRAY[${urgency.map(u => `'${u}'`).join(',')}])`);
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
      searchConditions.push(`d.requires_refrigeration = ${requiresRefrigeration}`);
    }

    if (dietaryInfo && dietaryInfo.length > 0) {
      searchConditions.push(`d.dietary_info && ARRAY[${dietaryInfo.map(d => `'${d}'`).join(',')}]`);
    }

    if (allergens && allergens.length > 0) {
      searchConditions.push(`NOT (d.allergens && ARRAY[${allergens.map(a => `'${a}'`).join(',')}])`);
    }

    if (availableFrom) {
      searchConditions.push(`d.available_from >= '${availableFrom}'`);
    }

    if (availableUntil) {
      searchConditions.push(`d.available_until <= '${availableUntil}'`);
    }

    const whereClause = searchConditions.length > 0 ? `AND ${searchConditions.join(' AND ')}` : '';

    // Use raw SQL for complex search with geospatial queries
    const donations = await this.prisma.$queryRaw`
      SELECT 
        d.*,
        (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance,
        u.email as donor_email,
        up.first_name as donor_first_name,
        up.last_name as donor_last_name,
        up.display_name as donor_display_name,
        up.avatar as donor_avatar,
        up.organization_name as donor_organization,
        up.average_rating as donor_rating,
        up.total_ratings as donor_total_ratings
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      INNER JOIN users u ON d.donor_id = u.id
      LEFT JOIN user_profiles up ON u.id = up.user_id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
        ${whereClause}
      HAVING distance < ${radius}
      ORDER BY ${sortBy === 'distance' ? 'distance' : 'd.created_at'} ${sortOrder.toUpperCase()}
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    // Get total count for pagination
    const totalCount = await this.prisma.$queryRaw`
      SELECT COUNT(*) as count
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
        ${whereClause}
      HAVING (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) < ${radius}
    `;

    return {
      donations,
      pagination: {
        page,
        limit,
        total: Number((totalCount as any)[0]?.count || 0),
        totalPages: Math.ceil(Number((totalCount as any)[0]?.count || 0) / limit),
      },
    };
  }

  async searchUsers(searchFilters: {
    query?: string;
    role?: UserRole;
    userType?: string;
    latitude?: number;
    longitude?: number;
    radius?: number;
    page?: number;
    limit?: number;
    isVerified?: boolean;
    minRating?: number;
  }) {
    const {
      query,
      role,
      userType,
      latitude,
      longitude,
      radius = 10,
      page = 1,
      limit = 20,
      isVerified,
      minRating,
    } = searchFilters;

    const offset = (page - 1) * limit;

    // Build search conditions
    const searchConditions: string[] = [];
    if (query) {
      searchConditions.push(
        `(u.email ILIKE '%${query}%' OR up.first_name ILIKE '%${query}%' OR up.last_name ILIKE '%${query}%' OR up.display_name ILIKE '%${query}%' OR up.organization_name ILIKE '%${query}%')`
      );
    }

    if (role) {
      searchConditions.push(`u.role = '${role}'`);
    }

    if (userType) {
      searchConditions.push(`u.user_type = '${userType}'`);
    }

    if (isVerified !== undefined) {
      searchConditions.push(`u.is_verified = ${isVerified}`);
    }

    if (minRating !== undefined) {
      searchConditions.push(`up.average_rating >= ${minRating}`);
    }

    const whereClause = searchConditions.length > 0 ? `AND ${searchConditions.join(' AND ')}` : '';

    // Use raw SQL for complex search with geospatial queries
    const users = await this.prisma.$queryRaw`
      SELECT 
        u.*,
        up.first_name,
        up.last_name,
        up.display_name,
        up.avatar,
        up.organization_name,
        up.bio,
        up.average_rating,
        up.total_ratings,
        up.total_donations,
        up.total_claims,
        up.impact_score,
        ${latitude && longitude ? `
        (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
        ` : 'NULL as distance'}
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN addresses a ON u.id = a.user_id AND a.is_default = true
      WHERE u.is_active = true
        ${whereClause}
        ${latitude && longitude ? `HAVING distance < ${radius}` : ''}
      ORDER BY up.average_rating DESC NULLS LAST, up.total_donations DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    // Get total count for pagination
    const totalCount = await this.prisma.$queryRaw`
      SELECT COUNT(*) as count
      FROM users u
      LEFT JOIN user_profiles up ON u.id = up.user_id
      LEFT JOIN addresses a ON u.id = a.user_id AND a.is_default = true
      WHERE u.is_active = true
        ${whereClause}
        ${latitude && longitude ? `HAVING (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) < ${radius}` : ''}
    `;

    return {
      users,
      pagination: {
        page,
        limit,
        total: Number((totalCount as any)[0]?.count || 0),
        totalPages: Math.ceil(Number((totalCount as any)[0]?.count || 0) / limit),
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

  async getSearchSuggestions(query: string, type: 'donations' | 'users' = 'donations') {
    if (type === 'donations') {
      const suggestions = await this.prisma.$queryRaw`
        SELECT DISTINCT
          d.title,
          d.category,
          d.subcategory
        FROM donations d
        WHERE d.status = 'ACTIVE'
          AND (d.title ILIKE '%${query}%' OR d.subcategory ILIKE '%${query}%')
        LIMIT 10
      `;

      return suggestions;
    } else {
      const suggestions = await this.prisma.$queryRaw`
        SELECT DISTINCT
          up.first_name,
          up.last_name,
          up.display_name,
          up.organization_name
        FROM users u
        LEFT JOIN user_profiles up ON u.id = up.user_id
        WHERE u.is_active = true
          AND (up.first_name ILIKE '%${query}%' OR up.last_name ILIKE '%${query}%' OR up.display_name ILIKE '%${query}%' OR up.organization_name ILIKE '%${query}%')
        LIMIT 10
      `;

      return suggestions;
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
} 