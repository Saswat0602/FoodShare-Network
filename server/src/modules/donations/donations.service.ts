import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateDonationDto } from './dto/create-donation.dto';
import { UpdateDonationDto } from './dto/update-donation.dto';
import { DonationFiltersDto } from './dto/donation-filters.dto';
import { DonationStatus, FoodCategory, DonationUrgency } from '@prisma/client';

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async createDonation(userId: string, createDonationDto: CreateDonationDto) {
    const {
      title,
      description,
      category,
      subcategory,
      quantity,
      unit,
      estimatedServings,
      expiryDate,
      bestBefore,
      harvestDate,
      freshness,
      allergens,
      dietaryInfo,
      ingredients,
      nutritionalInfo,
      addressId,
      pickupInstructions,
      availableFrom,
      availableUntil,
      urgency,
      requiresTransport,
      requiresRefrigeration,
      specialRequirements,
      images,
      // New pricing and targeting fields
      isFree,
      price,
      currency,
      paymentMethod,
      negotiable,
      targetRecipients,
      priorityRecipients,
    } = createDonationDto;

    // Use transaction for atomic operation
    const donation = await this.prisma.$transaction(async (tx) => {
      // Create donation with optimized includes
      const newDonation = await tx.donation.create({
        data: {
          donorId: userId,
          title,
          description,
          category,
          subcategory,
          quantity,
          unit,
          estimatedServings,
          expiryDate,
          bestBefore,
          harvestDate,
          freshness,
          allergens,
          dietaryInfo,
          ingredients,
          nutritionalInfo,
          addressId,
          pickupInstructions,
          availableFrom,
          availableUntil,
          urgency,
          requiresTransport,
          requiresRefrigeration,
          specialRequirements,
          // Pricing and targeting
          isFree: isFree ?? true,
          price,
          currency: currency ?? 'USD',
          paymentMethod,
          negotiable: negotiable ?? false,
          targetRecipients: targetRecipients ?? [],
          priorityRecipients: priorityRecipients ?? [],
          publishedAt: new Date(),
          images: {
            create: images?.map((url, index) => ({
              imageUrl: url,
              order: index,
            })),
          },
        },
        include: {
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
                  organizationName: true,
                },
              },
            },
          },
          address: {
            select: {
              id: true,
              street: true,
              city: true,
              state: true,
              country: true,
              postalCode: true,
              latitude: true,
              longitude: true,
              landmark: true,
              instructions: true,
            },
          },
          images: {
            select: {
              id: true,
              imageUrl: true,
              thumbnailUrl: true,
              altText: true,
              order: true,
            },
            orderBy: { order: 'asc' },
          },
          _count: {
            select: {
              claims: true,
              ratings: true,
            },
          },
        },
      });

      // Update donor statistics
      await tx.userProfile.update({
        where: { userId },
        data: {
          totalDonations: { increment: 1 },
        },
      });

      return newDonation;
    });

    return donation;
  }

  async findNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFiltersDto = {},
  ) {
    const {
      page = 1,
      limit = 20,
      category,
      urgency,
      search,
      sortBy = 'distance',
      sortOrder = 'asc',
      // New filter options
      pricingType,
      maxPrice,
      minPrice,
      targetRecipients,
      donorType,
    } = filters;

    const offset = (page - 1) * limit;

    // Build where clause with optimized conditions
    const whereClause: any = {
      status: DonationStatus.ACTIVE,
      availableUntil: { gt: new Date() },
    };

    if (category?.length > 0) {
      whereClause.category = { in: category };
    }

    if (urgency?.length > 0) {
      whereClause.urgency = { in: urgency };
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Add pricing filters
    if (pricingType === 'free') {
      whereClause.isFree = true;
    } else if (pricingType === 'paid') {
      whereClause.isFree = false;
    }

    if (minPrice !== undefined) {
      whereClause.price = { gte: minPrice };
    }

    if (maxPrice !== undefined) {
      whereClause.price = { ...whereClause.price, lte: maxPrice };
    }

    // Add target recipients filter
    if (targetRecipients?.length > 0) {
      whereClause.OR = [
        ...(whereClause.OR || []),
        { targetRecipients: { hasSome: targetRecipients } },
      ];
    }

    // Use raw SQL for geospatial queries with proper indexing
    const donations = await this.prisma.$queryRaw`
      SELECT 
        d.*,
        (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
        ${category?.length > 0 ? `AND d.category = ANY(${category})` : ''}
        ${urgency?.length > 0 ? `AND d.urgency = ANY(${urgency})` : ''}
        ${search ? `AND (d.title ILIKE ${`%${search}%`} OR d.description ILIKE ${`%${search}%`})` : ''}
        ${pricingType === 'free' ? `AND d.is_free = true` : ''}
        ${pricingType === 'paid' ? `AND d.is_free = false` : ''}
        ${minPrice !== undefined ? `AND d.price >= ${minPrice}` : ''}
        ${maxPrice !== undefined ? `AND d.price <= ${maxPrice}` : ''}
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
        ${category?.length > 0 ? `AND d.category = ANY(${category})` : ''}
        ${urgency?.length > 0 ? `AND d.urgency = ANY(${urgency})` : ''}
        ${search ? `AND (d.title ILIKE ${`%${search}%`} OR d.description ILIKE ${`%${search}%`})` : ''}
        ${pricingType === 'free' ? `AND d.is_free = true` : ''}
        ${pricingType === 'paid' ? `AND d.is_free = false` : ''}
        ${minPrice !== undefined ? `AND d.price >= ${minPrice}` : ''}
        ${maxPrice !== undefined ? `AND d.price <= ${maxPrice}` : ''}
      HAVING (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) < ${radius}
    `;

    // Enrich donations with related data
    const donationIds = donations.map((d: any) => d.id);
    const enrichedDonations = await this.prisma.donation.findMany({
      where: { id: { in: donationIds } },
      include: {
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
                organizationName: true,
                averageRating: true,
                totalRatings: true,
              },
            },
          },
        },
        address: {
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            country: true,
            postalCode: true,
            latitude: true,
            longitude: true,
            landmark: true,
            instructions: true,
          },
        },
        images: {
          select: {
            id: true,
            imageUrl: true,
            thumbnailUrl: true,
            altText: true,
            order: true,
          },
          orderBy: { order: 'asc' },
        },
        _count: {
          select: {
            claims: true,
            ratings: true,
          },
        },
      },
    });

    // Merge distance data
    const donationsWithDistance = enrichedDonations.map((donation) => {
      const rawDonation = donations.find((d: any) => d.id === donation.id);
      return {
        ...donation,
        distance: rawDonation?.distance,
      };
    });

    return {
      donations: donationsWithDistance,
      pagination: {
        page,
        limit,
        total: Number(totalCount[0]?.count || 0),
        totalPages: Math.ceil(Number(totalCount[0]?.count || 0) / limit),
      },
    };
  }

  async getSmartMatches(userId: string, userType: string, preferences: any = {}) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: true,
      },
    });

    if (!user || !user.addresses.length) {
      throw new BadRequestException('User must have at least one address');
    }

    const primaryAddress = user.addresses.find(addr => addr.isDefault) || user.addresses[0];
    
    // Get donations that match user preferences and capabilities
    const matchingDonations = await this.findNearbyDonations(
      primaryAddress.latitude,
      primaryAddress.longitude,
      user.profile?.maxPickupDistance || 10,
      {
        // Filter by user's preferred donation types
        pricingType: user.profile?.preferredDonationTypes?.includes('free') ? 'free' : 
                    user.profile?.preferredDonationTypes?.includes('paid') ? 'paid' : 'both',
        // Filter by target recipients if user is a specific type
        targetRecipients: this.getTargetRecipientsForUserType(userType),
        // Add other filters based on user preferences
        ...preferences,
      }
    );

    // Sort by relevance score
    const scoredDonations = matchingDonations.donations.map(donation => ({
      ...donation,
      relevanceScore: this.calculateRelevanceScore(donation, user, userType),
    }));

    scoredDonations.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return {
      donations: scoredDonations.slice(0, 20), // Return top 20 matches
      userPreferences: {
        maxDistance: user.profile?.maxPickupDistance || 10,
        preferredTypes: user.profile?.preferredDonationTypes || [],
        canVolunteer: user.profile?.canVolunteer || false,
      },
    };
  }

  private getTargetRecipientsForUserType(userType: string): string[] {
    const recipientMap = {
      'INDIVIDUAL': ['individuals'],
      'CHARITY_ORGANIZATION': ['charities', 'ngos'],
      'NGO': ['charities', 'ngos'],
      'SOCIAL_WORKER': ['social_workers', 'charities'],
      'COMMUNITY_CENTER': ['charities', 'ngos', 'individuals'],
      'FOOD_BANK': ['charities', 'ngos'],
      'VOLUNTEER_ORGANIZATION': ['charities', 'ngos', 'social_workers'],
      'RESTAURANT': ['individuals', 'charities', 'ngos'],
      'HOTEL': ['individuals', 'charities', 'ngos'],
      'GROCERY_STORE': ['individuals', 'charities', 'ngos'],
    };

    return recipientMap[userType] || ['individuals', 'charities', 'ngos'];
  }

  private calculateRelevanceScore(donation: any, user: any, userType: string): number {
    let score = 0;

    // Distance score (closer = higher score)
    if (donation.distance) {
      score += Math.max(0, 10 - donation.distance);
    }

    // Urgency score
    const urgencyScores = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
    score += urgencyScores[donation.urgency] || 1;

    // Pricing preference score
    if (user.profile?.preferredDonationTypes?.includes('free') && donation.isFree) {
      score += 3;
    } else if (user.profile?.preferredDonationTypes?.includes('paid') && !donation.isFree) {
      score += 2;
    }

    // Target recipient match score
    const userTargets = this.getTargetRecipientsForUserType(userType);
    const hasTargetMatch = donation.targetRecipients?.some((target: string) => 
      userTargets.includes(target)
    );
    if (hasTargetMatch) {
      score += 2;
    }

    // Priority recipient bonus
    if (donation.priorityRecipients?.includes(userType.toLowerCase())) {
      score += 3;
    }

    // Donor rating score
    if (donation.donor?.profile?.averageRating) {
      score += donation.donor.profile.averageRating;
    }

    return score;
  }

  async getDonationById(id: string, userId?: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      include: {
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
                organizationName: true,
                averageRating: true,
                totalRatings: true,
              },
            },
          },
        },
        address: {
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            country: true,
            postalCode: true,
            latitude: true,
            longitude: true,
            landmark: true,
            instructions: true,
          },
        },
        images: {
          select: {
            id: true,
            imageUrl: true,
            thumbnailUrl: true,
            altText: true,
            order: true,
          },
          orderBy: { order: 'asc' },
        },
        claims: {
          where: userId ? { claimantId: userId } : undefined,
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
          take: 1,
        },
        _count: {
          select: {
            claims: true,
            ratings: true,
          },
        },
      },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    // Increment view count
    await this.prisma.donation.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return {
      ...donation,
      isClaimedByUser: donation.claims.length > 0,
    };
  }

  async getUserDonations(userId: string, filters: {
    page?: number;
    limit?: number;
    status?: DonationStatus;
  }) {
    const { page = 1, limit = 20, status } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = { donorId: userId };
    if (status) {
      whereClause.status = status;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where: whereClause,
        include: {
          address: {
            select: {
              id: true,
              street: true,
              city: true,
              state: true,
              country: true,
              postalCode: true,
            },
          },
          images: {
            select: {
              id: true,
              imageUrl: true,
              thumbnailUrl: true,
            },
            take: 1,
          },
          _count: {
            select: {
              claims: true,
              ratings: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.donation.count({ where: whereClause }),
    ]);

    return {
      donations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateDonation(id: string, userId: string, updateDonationDto: UpdateDonationDto) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      select: { donorId: true, status: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new BadRequestException('You can only update your own donations');
    }

    if (donation.status !== DonationStatus.ACTIVE && donation.status !== DonationStatus.DRAFT) {
      throw new BadRequestException('Cannot update donation in current status');
    }

    return this.prisma.donation.update({
      where: { id },
      data: updateDonationDto,
      include: {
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
                organizationName: true,
              },
            },
          },
        },
        address: {
          select: {
            id: true,
            street: true,
            city: true,
            state: true,
            country: true,
            postalCode: true,
            latitude: true,
            longitude: true,
            landmark: true,
            instructions: true,
          },
        },
        images: {
          select: {
            id: true,
            imageUrl: true,
            thumbnailUrl: true,
            altText: true,
            order: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async deleteDonation(id: string, userId: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      select: { donorId: true, status: true, _count: { select: { claims: true } } },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new BadRequestException('You can only delete your own donations');
    }

    if (donation._count.claims > 0) {
      throw new BadRequestException('Cannot delete donation with existing claims');
    }

    await this.prisma.$transaction(async (tx) => {
      // Delete donation images
      await tx.donationImage.deleteMany({
        where: { donationId: id },
      });

      // Delete donation
      await tx.donation.delete({
        where: { id },
      });

      // Update donor statistics
      await tx.userProfile.update({
        where: { userId },
        data: {
          totalDonations: { decrement: 1 },
        },
      });
    });

    return { message: 'Donation deleted successfully' };
  }

  async getDonationStats(userId: string) {
    const stats = await this.prisma.donation.groupBy({
      by: ['status'],
      where: { donorId: userId },
      _count: { status: true },
    });

    const totalDonations = await this.prisma.donation.count({
      where: { donorId: userId },
    });

    const totalViews = await this.prisma.donation.aggregate({
      where: { donorId: userId },
      _sum: { viewCount: true },
    });

    const totalClaims = await this.prisma.donation.aggregate({
      where: { donorId: userId },
      _sum: { claimCount: true },
    });

    return {
      totalDonations,
      totalViews: totalViews._sum.viewCount || 0,
      totalClaims: totalClaims._sum.claimCount || 0,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat.status] = stat._count.status;
        return acc;
      }, {} as Record<string, number>),
    };
  }
} 