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
    filters: DonationFiltersDto = {}
  ) {
    const {
      page = 1,
      limit = 20,
      category,
      urgency,
      search,
      sortBy = 'distance',
      sortOrder = 'asc',
    } = filters;

    const whereClause: any = {
      status: 'ACTIVE',
      availableUntil: {
        gt: new Date(),
      },
    };

    if (category && category.length > 0) {
      whereClause.category = { in: category };
    }

    if (urgency && urgency.length > 0) {
      whereClause.urgency = { in: urgency };
    }

    // Use raw SQL for geospatial queries with proper indexing
    const donations = await this.prisma.$queryRaw<any[]>`
      SELECT d.*,
             (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
             * cos(radians(a.longitude) - radians(${longitude}))
             + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
        ${category && category.length > 0 ? `AND d.category = ANY(${category})` : ''}
        ${urgency && urgency.length > 0 ? `AND d.urgency = ANY(${urgency})` : ''}
        ${search ? `AND (d.title ILIKE ${`%${search}%`} OR d.description ILIKE ${`%${search}%`})` : ''}
      HAVING distance < ${radius}
      ORDER BY ${sortBy === 'distance' ? 'distance' : 'd.created_at'} ${sortOrder.toUpperCase()}
      LIMIT ${limit}
      OFFSET ${(page - 1) * limit}
    `;

    // Get total count for pagination
    const totalCount = await this.prisma.$queryRaw<any[]>`
      SELECT COUNT(*) as count
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
        ${category && category.length > 0 ? `AND d.category = ANY(${category})` : ''}
        ${urgency && urgency.length > 0 ? `AND d.urgency = ANY(${urgency})` : ''}
        ${search ? `AND (d.title ILIKE ${`%${search}%`} OR d.description ILIKE ${`%${search}%`})` : ''}
      HAVING (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
        * cos(radians(a.longitude) - radians(${longitude}))
        + sin(radians(${latitude})) * sin(radians(a.latitude)))) < ${radius}
    `;

    // Get donation details with relations
    const donationIds = donations.map((d: any) => d.id);
    const donationsWithDetails = await this.prisma.donation.findMany({
      where: { id: { in: donationIds } },
      include: {
        images: true,
        donor: {
          include: {
            profile: true,
          },
        },
        address: true,
      },
    });

    // Merge distance data with donation details
    const donationsWithDistance = donationsWithDetails.map((donation) => {
      const rawDonation = donations.find((d: any) => d.id === donation.id);
      return {
        ...donation,
        distance: rawDonation?.distance || 0,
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

    // Extract only the fields that can be updated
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
      pickupInstructions,
      availableFrom,
      availableUntil,
      urgency,
      isPublic,
      requiresTransport,
      requiresRefrigeration,
      specialRequirements,
      isFree,
      price,
      currency,
      paymentMethod,
      negotiable,
      targetRecipients,
      priorityRecipients,
    } = updateDonationDto;

    // Prepare update data with proper type handling
    const updateData: any = {};
    
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (subcategory !== undefined) updateData.subcategory = subcategory;
    if (quantity !== undefined) updateData.quantity = quantity;
    if (unit !== undefined) updateData.unit = unit;
    if (estimatedServings !== undefined) updateData.estimatedServings = estimatedServings;
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (bestBefore !== undefined) updateData.bestBefore = bestBefore ? new Date(bestBefore) : null;
    if (harvestDate !== undefined) updateData.harvestDate = harvestDate ? new Date(harvestDate) : null;
    if (freshness !== undefined) updateData.freshness = freshness;
    if (allergens !== undefined) updateData.allergens = allergens;
    if (dietaryInfo !== undefined) updateData.dietaryInfo = dietaryInfo;
    if (ingredients !== undefined) updateData.ingredients = ingredients;
    if (nutritionalInfo !== undefined) updateData.nutritionalInfo = nutritionalInfo;
    if (pickupInstructions !== undefined) updateData.pickupInstructions = pickupInstructions;
    if (availableFrom !== undefined) updateData.availableFrom = new Date(availableFrom);
    if (availableUntil !== undefined) updateData.availableUntil = new Date(availableUntil);
    if (urgency !== undefined) updateData.urgency = urgency;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (requiresTransport !== undefined) updateData.requiresTransport = requiresTransport;
    if (requiresRefrigeration !== undefined) updateData.requiresRefrigeration = requiresRefrigeration;
    if (specialRequirements !== undefined) updateData.specialRequirements = specialRequirements;
    if (isFree !== undefined) updateData.isFree = isFree;
    if (price !== undefined) updateData.price = price;
    if (currency !== undefined) updateData.currency = currency;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (negotiable !== undefined) updateData.negotiable = negotiable;
    if (targetRecipients !== undefined) updateData.targetRecipients = targetRecipients;
    if (priorityRecipients !== undefined) updateData.priorityRecipients = priorityRecipients;

    return this.prisma.donation.update({
      where: { id },
      data: updateData,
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

  async getSmartMatches(userId: string, userType: string, preferences: any) {
    // Get user's profile and preferences
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        addresses: {
          where: { isDefault: true },
          take: 1,
        },
      },
    });

    if (!user || !user.addresses.length) {
      return { donations: [], message: 'No location found for user' };
    }

    const userAddress = user.addresses[0];
    const userProfile = user.profile;

    // Build smart matching criteria based on user type and preferences
    let targetRecipients: string[] = [];
    let maxDistance = 10; // Default 10km

    switch (userType) {
      case 'INDIVIDUAL':
        targetRecipients = ['individuals'];
        break;
      case 'CHARITY_ORGANIZATION':
      case 'NGO':
        targetRecipients = ['charities', 'ngos'];
        maxDistance = 20;
        break;
      case 'SOCIAL_WORKER':
        targetRecipients = ['social_workers'];
        maxDistance = 15;
        break;
      default:
        targetRecipients = ['individuals', 'charities', 'ngos', 'social_workers'];
    }

    // Get user preferences
    const preferredCategories = userProfile?.preferredDonationTypes || [];
    const maxPickupDistance = userProfile?.maxPickupDistance || maxDistance;

    // Find matching donations
    const filters: DonationFiltersDto = {
      targetRecipients,
      category: preferredCategories.length > 0 ? preferredCategories as any : undefined,
    };

    const matches = await this.findNearbyDonations(
      userAddress.latitude,
      userAddress.longitude,
      maxPickupDistance,
      filters,
    );

    // Calculate relevance scores
    const scoredMatches = matches.donations.map((donation: any) => {
      const relevanceScore = this.calculateRelevanceScore(donation, user, preferences);
      return {
        ...donation,
        relevanceScore,
      };
    });

    // Sort by relevance score
    scoredMatches.sort((a: any, b: any) => b.relevanceScore - a.relevanceScore);

    return {
      donations: scoredMatches.slice(0, 10), // Return top 10 matches
      userType,
      preferences: {
        targetRecipients,
        maxDistance: maxPickupDistance,
        preferredCategories,
      },
    };
  }

  private calculateRelevanceScore(donation: any, user: any, preferences: any): number {
    let score = 0;

    // Base score for matching target recipients
    if (donation.targetRecipients?.some((target: string) => 
      this.getTargetRecipientsForUserType(user.userType).includes(target)
    )) {
      score += 30;
    }

    // Distance score (closer = higher score)
    const distance = donation.distance || 0;
    if (distance <= 5) score += 25;
    else if (distance <= 10) score += 15;
    else if (distance <= 20) score += 5;

    // Urgency score
    if (donation.urgency === 'CRITICAL') score += 20;
    else if (donation.urgency === 'HIGH') score += 15;
    else if (donation.urgency === 'MEDIUM') score += 10;

    // Category preference score
    const userProfile = user.profile;
    if (userProfile?.preferredDonationTypes?.includes(donation.category)) {
      score += 15;
    }

    // Free vs paid preference
    if (userProfile?.preferredDonationTypes?.includes('free') && donation.isFree) {
      score += 10;
    }

    // Freshness score
    if (donation.freshness === 'fresh') score += 10;
    else if (donation.freshness === 'good') score += 5;

    return score;
  }

  private getTargetRecipientsForUserType(userType: string): string[] {
    switch (userType) {
      case 'INDIVIDUAL':
        return ['individuals'];
      case 'CHARITY_ORGANIZATION':
      case 'NGO':
        return ['charities', 'ngos'];
      case 'SOCIAL_WORKER':
        return ['social_workers'];
      case 'RESTAURANT':
      case 'HOTEL':
      case 'GROCERY_STORE':
        return ['charities', 'ngos', 'social_workers'];
      default:
        return ['individuals', 'charities', 'ngos', 'social_workers'];
    }
  }
} 