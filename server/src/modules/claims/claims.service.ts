import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { ClaimStatus } from '@prisma/client';

interface UpdateClaimDto {
  confirmedQuantity?: number;
  scheduledPickupTime?: string;
  notes?: string;
}

@Injectable()
export class ClaimsService {
  constructor(private prisma: PrismaService) {}

  async createClaim(userId: string, createClaimDto: CreateClaimDto) {
    const { donationId, requestedQuantity, preferredPickupTime, requirements, notes } = createClaimDto;

    // Use transaction for atomic operation with optimized queries
    const claim = await this.prisma.$transaction(async (tx) => {
      // Check if donation exists and is available with minimal data
      const donation = await tx.donation.findUnique({
        where: { id: donationId },
        select: {
          id: true,
          status: true,
          donorId: true,
          title: true,
        },
      });

      if (!donation) {
        throw new NotFoundException('Donation not found');
      }

      if (donation.status !== 'ACTIVE') {
        throw new BadRequestException('Donation is not available for claiming');
      }

      // Check if user has already claimed this donation with optimized query
      const existingClaim = await tx.claim.findFirst({
        where: {
          donationId,
          claimantId: userId,
          status: { in: ['PENDING', 'CONFIRMED', 'SCHEDULED'] },
        },
        select: { id: true },
      });

      if (existingClaim) {
        throw new BadRequestException('You have already claimed this donation');
      }

      // Create claim with optimized includes
      const newClaim = await tx.claim.create({
        data: {
          donationId,
          claimantId: userId,
          requestedQuantity,
          preferredPickupTime,
          requirements,
          notes,
          status: ClaimStatus.PENDING,
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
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
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      // Update donation claim count atomically
      await tx.donation.update({
        where: { id: donationId },
        data: { claimCount: { increment: 1 } },
      });

      return newClaim;
    });

    return claim;
  }

  async getUserClaims(userId: string, role: 'claimant' | 'donor', filters: {
    page?: number;
    limit?: number;
    status?: ClaimStatus;
  } = {}) {
    const { page = 1, limit = 20, status } = filters;
    const offset = (page - 1) * limit;

    const whereClause: any = role === 'claimant' 
      ? { claimantId: userId }
      : { donation: { donorId: userId } };

    if (status) {
      whereClause.status = status;
    }

    // Use optimized query with selective includes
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
              status: true,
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
                  organizationName: true,
                },
              },
            },
          },
          pickupAssignments: {
            select: {
              id: true,
              status: true,
              volunteer: {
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
            },
            take: 1,
            orderBy: { createdAt: 'desc' },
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

  async getClaimById(claimId: string) {
    const claim = await this.prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        donation: {
          select: {
            id: true,
            title: true,
            description: true,
            category: true,
            quantity: true,
            unit: true,
            status: true,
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
                organizationName: true,
                averageRating: true,
                totalRatings: true,
              },
            },
          },
        },
        pickupAssignments: {
          select: {
            id: true,
            status: true,
            assignedAt: true,
            acceptedAt: true,
            startedAt: true,
            completedAt: true,
            volunteer: {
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
            pickupLocations: {
              select: {
                id: true,
                type: true,
                order: true,
                estimatedArrival: true,
                actualArrival: true,
                notes: true,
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
                  },
                },
              },
              orderBy: { order: 'asc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        pickupLogs: {
          select: {
            id: true,
            verifiedAt: true,
            actualQuantity: true,
            qualityRating: true,
            condition: true,
            notes: true,
            issues: true,
          },
          orderBy: { verifiedAt: 'desc' },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    return claim;
  }

  async confirmClaim(claimId: string, donorId: string, updateClaimDto: UpdateClaimDto) {
    const { confirmedQuantity, scheduledPickupTime, notes } = updateClaimDto;

    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
             const claim = await tx.claim.findUnique({
         where: { id: claimId },
         select: {
           id: true,
           status: true,
           notes: true,
           donation: {
             select: {
               id: true,
               donorId: true,
             },
           },
         },
       });

      if (!claim) {
        throw new NotFoundException('Claim not found');
      }

      if (claim.donation.donorId !== donorId) {
        throw new BadRequestException('You can only confirm claims for your own donations');
      }

      if (claim.status !== ClaimStatus.PENDING) {
        throw new BadRequestException('Claim is not in pending status');
      }

      // Update claim with optimized includes
      const updated = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.CONFIRMED,
          confirmedQuantity,
          scheduledPickupTime: scheduledPickupTime ? new Date(scheduledPickupTime) : undefined,
          confirmedAt: new Date(),
          notes: notes || claim.notes,
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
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
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      return updated;
    });

    return updatedClaim;
  }

  async cancelClaim(claimId: string, userId: string, reason: string) {
    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
      const claim = await tx.claim.findUnique({
        where: { id: claimId },
        select: {
          id: true,
          status: true,
          claimantId: true,
          donation: {
            select: {
              id: true,
              donorId: true,
            },
          },
        },
      });

      if (!claim) {
        throw new NotFoundException('Claim not found');
      }

      // Check if user is authorized to cancel (claimant or donor)
      if (claim.claimantId !== userId && claim.donation.donorId !== userId) {
        throw new BadRequestException('You are not authorized to cancel this claim');
      }

      const updated = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.CANCELLED,
          notes: reason,
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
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
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      return updated;
    });

    return updatedClaim;
  }

  async completeClaim(claimId: string, userId: string) {
    // Use transaction for atomic operation
    const updatedClaim = await this.prisma.$transaction(async (tx) => {
      const claim = await tx.claim.findUnique({
        where: { id: claimId },
        select: {
          id: true,
          status: true,
          claimantId: true,
          donationId: true,
        },
      });

      if (!claim) {
        throw new NotFoundException('Claim not found');
      }

      if (claim.claimantId !== userId) {
        throw new BadRequestException('You can only complete your own claims');
      }

      const updated = await tx.claim.update({
        where: { id: claimId },
        data: {
          status: ClaimStatus.COMPLETED,
          completedAt: new Date(),
        },
        include: {
          donation: {
            select: {
              id: true,
              title: true,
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
                  organizationName: true,
                },
              },
            },
          },
        },
      });

      // Update user statistics
      await tx.userProfile.update({
        where: { userId },
        data: {
          totalClaims: { increment: 1 },
        },
      });

      return updated;
    });

    return updatedClaim;
  }

  async getClaimStats(userId: string) {
    const stats = await this.prisma.claim.groupBy({
      by: ['status'],
      where: { claimantId: userId },
      _count: { status: true },
    });

    const totalClaims = await this.prisma.claim.count({
      where: { claimantId: userId },
    });

    const completedClaims = await this.prisma.claim.count({
      where: {
        claimantId: userId,
        status: ClaimStatus.COMPLETED,
      },
    });

    return {
      totalClaims,
      completedClaims,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat.status] = stat._count.status;
        return acc;
      }, {} as Record<string, number>),
    };
  }
} 