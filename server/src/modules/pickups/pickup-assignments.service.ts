import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { PickupStatus } from '@prisma/client';

@Injectable()
export class PickupAssignmentsService {
  constructor(private prisma: PrismaService) {}

  async createPickupAssignment(claimId: string) {
    return this.prisma.pickupAssignment.create({
      data: {
        claimId,
        status: PickupStatus.ASSIGNED,
      },
      include: {
        claim: {
          include: {
            donation: {
              include: {
                donor: { include: { profile: true } },
                address: true,
              },
            },
            claimant: { include: { profile: true } },
          },
        },
      },
    });
  }

  async updatePickupLocation(
    assignmentId: string,
    locationData: {
      addressId: string;
      type: string;
      order: number;
      estimatedArrival?: Date;
      notes?: string;
    },
  ) {
    return this.prisma.pickupLocation.create({
      data: {
        pickupAssignmentId: assignmentId,
        ...locationData,
      },
      include: {
        address: true,
      },
    });
  }

  async getPickupLocations(assignmentId: string) {
    return this.prisma.pickupLocation.findMany({
      where: { pickupAssignmentId: assignmentId },
      include: {
        address: true,
      },
      orderBy: { order: 'asc' },
    });
  }
}
