import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateDonationDto } from './dto/create-donation.dto';
import { UpdateDonationDto } from './dto/update-donation.dto';
import { DonationFiltersDto } from './dto/donation-filters.dto';

@Injectable()
export class DonationsService {
  constructor(private prisma: PrismaService) {}

  async createDonation(userId: string, createDonationDto: CreateDonationDto) {
    const donation = await this.prisma.donation.create({
      data: {
        ...createDonationDto,
        donorId: userId,
        publishedAt: new Date(),
        images: {
          create: createDonationDto.images?.map((url, index) => ({
            imageUrl: url,
            order: index,
          })),
        },
      },
      include: {
        images: true,
        address: true,
        donor: {
          include: {
            profile: true,
          },
        },
      },
    });

    return donation;
  }

  async findAll(filters: DonationFiltersDto = {}) {
    const {
      page = 1,
      limit = 20,
      category,
      urgency,
      latitude,
      longitude,
      radius = 10,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    const whereClause: any = {
      status: status || 'ACTIVE',
      availableUntil: {
        gt: new Date(),
      },
    };

    if (category) {
      whereClause.category = { in: Array.isArray(category) ? category : [category] };
    }

    if (urgency) {
      whereClause.urgency = { in: Array.isArray(urgency) ? urgency : [urgency] };
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [donations, total] = await Promise.all([
      this.prisma.donation.findMany({
        where: whereClause,
        include: {
          images: true,
          address: true,
          donor: {
            include: {
              profile: true,
            },
          },
          _count: {
            select: {
              claims: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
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

  async findOne(id: string, userId?: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
      include: {
        images: true,
        address: true,
        donor: {
          include: {
            profile: true,
          },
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
        ratings: {
          include: {
            fromUser: {
              include: {
                profile: true,
              },
            },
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

    return donation;
  }

  async updateDonation(id: string, userId: string, updateDonationDto: UpdateDonationDto) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new ForbiddenException('You can only update your own donations');
    }

    const updatedDonation = await this.prisma.donation.update({
      where: { id },
      data: updateDonationDto as any,
      include: {
        images: true,
        address: true,
        donor: {
          include: {
            profile: true,
          },
        },
      },
    });

    return updatedDonation;
  }

  async removeDonation(id: string, userId: string) {
    const donation = await this.prisma.donation.findUnique({
      where: { id },
    });

    if (!donation) {
      throw new NotFoundException('Donation not found');
    }

    if (donation.donorId !== userId) {
      throw new ForbiddenException('You can only delete your own donations');
    }

    await this.prisma.donation.delete({
      where: { id },
    });

    return { message: 'Donation deleted successfully' };
  }

  async findNearbyDonations(latitude: number, longitude: number, radius: number = 10, filters: DonationFiltersDto = {}) {
    const whereClause: any = {
      status: 'ACTIVE',
      availableUntil: {
        gt: new Date(),
      },
    };

    if (filters.category) {
      whereClause.category = { in: Array.isArray(filters.category) ? filters.category : [filters.category] };
    }

    if (filters.urgency) {
      whereClause.urgency = { in: Array.isArray(filters.urgency) ? filters.urgency : [filters.urgency] };
    }

    // Use raw SQL for geospatial queries
    const donations = await this.prisma.$queryRaw`
      SELECT d.*,
             (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
             * cos(radians(a.longitude) - radians(${longitude}))
             + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
      HAVING distance < ${radius}
      ORDER BY distance ASC
      LIMIT ${filters.limit || 20}
      OFFSET ${((filters.page || 1) - 1) * (filters.limit || 20)}
    `;

    return donations;
  }
} 