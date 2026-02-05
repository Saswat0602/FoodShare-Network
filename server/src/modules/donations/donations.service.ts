import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateDonationDto } from './dto/create-donation.dto';
import { UpdateDonationDto } from './dto/update-donation.dto';
import { DonationFiltersDto } from './dto/donation-filters.dto';
import { DonationStatus, FoodCategory, DonationUrgency } from '@prisma/client';
import { SearchService } from './services/search.service';
import { MatchingService } from './services/matching.service';
import { AnalyticsService } from './services/analytics.service';
import { DonationHelper } from './helpers/donation.helper';
import { DonationAnalyticsUpdaterService } from '../analytics/services/donation-analytics-updater.service';

@Injectable()
export class DonationsService {
  constructor(
    private prisma: PrismaService,
    private searchService: SearchService,
    private matchingService: MatchingService,
    private analyticsService: AnalyticsService,
    private donationAnalyticsUpdater: DonationAnalyticsUpdaterService,
  ) {}

  async createDonation(userId: string, createDonationDto: CreateDonationDto) {
    console.log('🚀 Creating donation for user:', userId);
    console.log('📝 Donation data:', createDonationDto);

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

    try {
      // Use transaction for atomic operation
      const donation = await this.prisma.$transaction(async (tx) => {
        console.log('🔧 Starting database transaction...');

        // Handle address - create default if not provided
        let finalAddressId = addressId;
        if (!finalAddressId) {
          console.log('📍 No address provided, creating default address...');
          const defaultAddress = await tx.address.create({
            data: {
              userId: userId,
              street: 'Default Location',
              city: 'Default City',
              state: 'Default State',
              country: 'India',
              postalCode: '000000',
              latitude: 0,
              longitude: 0,
              isDefault: true,
              label: 'Default',
            },
          });
          finalAddressId = defaultAddress.id;
          console.log('✅ Default address created:', finalAddressId);
        }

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
            addressId: finalAddressId,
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
            // Explicitly set status and publishedAt
            status: 'ACTIVE',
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

        console.log('✅ Donation created successfully:', newDonation.id);
        return newDonation;
      });

      // Update analytics (outside transaction to avoid blocking)
      try {
        await this.donationAnalyticsUpdater.updateOnDonationCreated();
        await this.donationAnalyticsUpdater.updateUserAnalyticsOnDonation(
          userId,
        );
      } catch (error: unknown) {
        console.error('⚠️ Failed to update analytics:', error);
        // Don't fail the donation creation if analytics update fails
      }

      console.log('🎉 Transaction completed successfully');
      return {
        success: true,
        donation: DonationHelper.formatDonationForPublic(donation),
        message: 'Donation created successfully',
      };
    } catch (error: unknown) {
      console.error('❌ Error creating donation:', error);
      console.error(
        '❌ Error details:',
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  async findNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFiltersDto = {},
    userId?: string,
  ) {
    return this.searchService.findNearbyDonations(
      latitude,
      longitude,
      radius,
      filters,
      userId,
    );
  }

  async getAllDonations(filters: DonationFiltersDto = {}, userId?: string) {
    return this.searchService.getAllDonations(filters, userId);
  }

  async getDonationById(id: string, userId?: string) {
    return this.analyticsService.getDonationById(id, userId);
  }

  async getUserDonations(
    userId: string,
    filters: {
      page?: number;
      limit?: number;
      status?: DonationStatus;
    },
  ) {
    // Convert DonationStatus enum to string for analytics service
    const analyticsFilters = {
      ...filters,
      status: filters.status ? filters.status.toString() : undefined,
    };
    return this.analyticsService.getUserDonations(userId, analyticsFilters);
  }

  async updateDonation(
    id: string,
    userId: string,
    updateDonationDto: UpdateDonationDto,
  ) {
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

    if (
      donation.status !== DonationStatus.ACTIVE &&
      donation.status !== DonationStatus.DRAFT
    ) {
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
    if (estimatedServings !== undefined)
      updateData.estimatedServings = estimatedServings;
    if (expiryDate !== undefined)
      updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (bestBefore !== undefined)
      updateData.bestBefore = bestBefore ? new Date(bestBefore) : null;
    if (harvestDate !== undefined)
      updateData.harvestDate = harvestDate ? new Date(harvestDate) : null;
    if (freshness !== undefined) updateData.freshness = freshness;
    if (allergens !== undefined) updateData.allergens = allergens;
    if (dietaryInfo !== undefined) updateData.dietaryInfo = dietaryInfo;
    if (ingredients !== undefined) updateData.ingredients = ingredients;
    if (nutritionalInfo !== undefined)
      updateData.nutritionalInfo = nutritionalInfo;
    if (pickupInstructions !== undefined)
      updateData.pickupInstructions = pickupInstructions;
    if (availableFrom !== undefined)
      updateData.availableFrom = new Date(availableFrom);
    if (availableUntil !== undefined)
      updateData.availableUntil = new Date(availableUntil);
    if (urgency !== undefined) updateData.urgency = urgency;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (requiresTransport !== undefined)
      updateData.requiresTransport = requiresTransport;
    if (requiresRefrigeration !== undefined)
      updateData.requiresRefrigeration = requiresRefrigeration;
    if (specialRequirements !== undefined)
      updateData.specialRequirements = specialRequirements;
    if (isFree !== undefined) updateData.isFree = isFree;
    if (price !== undefined) updateData.price = price;
    if (currency !== undefined) updateData.currency = currency;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
    if (negotiable !== undefined) updateData.negotiable = negotiable;
    if (targetRecipients !== undefined)
      updateData.targetRecipients = targetRecipients;
    if (priorityRecipients !== undefined)
      updateData.priorityRecipients = priorityRecipients;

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
      select: {
        donorId: true,
        status: true,
        _count: { select: { claims: true } },
      },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new BadRequestException('You can only delete your own donations');
    }

    if (donation._count.claims > 0) {
      throw new BadRequestException(
        'Cannot delete donation with existing claims',
      );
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
    return this.analyticsService.getDonationStats(userId);
  }

  async getSmartMatches(userId: string, userType: string, preferences: any) {
    return this.matchingService.getSmartMatches(userId, userType, preferences);
  }

  // NEW: Get donation trends
  async getTrends(timeframe: string = '7d') {
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await this.prisma.donation.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return {
      timeframe,
      data: trends.map((trend) => ({
        date: trend.createdAt.toISOString().split('T')[0],
        count: trend._count.id,
      })),
    };
  }

  // NEW: Get donation statistics (without userId parameter)
  async getStats() {
    const [totalDonations, activeDonations, completedDonations] =
      await Promise.all([
        this.prisma.donation.count(),
        this.prisma.donation.count({ where: { status: 'ACTIVE' } }),
        this.prisma.donation.count({ where: { status: 'COMPLETED' } }),
      ]);

    return {
      totalDonations,
      activeDonations,
      completedDonations,
      averageValue: 0, // Calculate based on your business logic
    };
  }

  // NEW: Search donations
  async searchDonations(searchFilters: any) {
    const { q, category, status, page = 1, limit = 20 } = searchFilters;

    const where: any = {};

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where,
        include: {
          donor: {
            select: {
              id: true,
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
          address: {
            select: {
              city: true,
              state: true,
              country: true,
            },
          },
          images: {
            select: {
              imageUrl: true,
              thumbnailUrl: true,
            },
            take: 1,
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
    };
  }

  // NEW: Upload images for a donation
  async uploadImages(donationId: string, userId: string, files: any[]) {
    // Verify donation exists and user owns it
    const donation = await this.prisma.donation.findUnique({
      where: { id: donationId },
      select: { donorId: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new BadRequestException(
        'You can only upload images to your own donations',
      );
    }

    // Process and upload images (this is a simplified version)
    const imageUrls = files.map((file, index) => ({
      imageUrl: `/uploads/donations/${donationId}/${file.filename}`,
      thumbnailUrl: `/uploads/donations/${donationId}/thumbnails/${file.filename}`,
      altText: `Donation image ${index + 1}`,
      order: index,
    }));

    // Save image records to database
    const savedImages = await this.prisma.donationImage.createMany({
      data: imageUrls.map((img) => ({
        donationId,
        ...img,
      })),
    });

    return {
      images: imageUrls.map((img) => img.imageUrl),
      message: `${files.length} images uploaded successfully`,
    };
  }
}
