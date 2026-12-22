import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/database/prisma.service';
import { PickupStatus } from '@prisma/client';

@Injectable()
export class PickupsService {
  constructor(private prisma: PrismaService) {}

  async getPickupAssignments(filters: {
    status?: PickupStatus;
    volunteerId?: string;
    date?: string;
  }) {
    const whereClause: any = {};

    if (filters.status) {
      whereClause.status = filters.status;
    }

    if (filters.volunteerId) {
      whereClause.volunteerId = filters.volunteerId;
    }

    if (filters.date) {
      const startDate = new Date(filters.date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);

      whereClause.assignedAt = {
        gte: startDate,
        lt: endDate,
      };
    }

    return this.prisma.pickupAssignment.findMany({
      where: whereClause,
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
        volunteer: {
          include: { profile: true },
        },
        pickupLocations: {
          include: { address: true },
        },
      },
      orderBy: { assignedAt: 'desc' },
    });
  }

  async getPickupAssignmentById(id: string) {
    const assignment = await this.prisma.pickupAssignment.findUnique({
      where: { id },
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
        volunteer: {
          include: { profile: true },
        },
        pickupLocations: {
          include: { address: true },
        },
        pickupLogs: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException('Pickup assignment not found');
    }

    return assignment;
  }

  async assignVolunteer(assignmentId: string, volunteerId: string) {
    const assignment = await this.prisma.pickupAssignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException('Pickup assignment not found');
    }

    if (assignment.status !== PickupStatus.ASSIGNED) {
      throw new BadRequestException('Assignment is not in assigned status');
    }

    return this.prisma.pickupAssignment.update({
      where: { id: assignmentId },
      data: {
        volunteerId,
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
        volunteer: {
          include: { profile: true },
        },
      },
    });
  }

  async acceptPickup(assignmentId: string, volunteerId: string) {
    const assignment = await this.prisma.pickupAssignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException('Pickup assignment not found');
    }

    if (assignment.volunteerId !== volunteerId) {
      throw new BadRequestException('You can only accept your own assignments');
    }

    if (assignment.status !== PickupStatus.ASSIGNED) {
      throw new BadRequestException('Assignment is not in assigned status');
    }

    return this.prisma.pickupAssignment.update({
      where: { id: assignmentId },
      data: {
        status: PickupStatus.ACCEPTED,
        acceptedAt: new Date(),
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
        volunteer: {
          include: { profile: true },
        },
      },
    });
  }

  async startPickup(
    assignmentId: string,
    volunteerId: string,
    _location: { latitude: number; longitude: number },
  ) {
    const assignment = await this.prisma.pickupAssignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException('Pickup assignment not found');
    }

    if (assignment.volunteerId !== volunteerId) {
      throw new BadRequestException('You can only start your own pickups');
    }

    if (assignment.status !== PickupStatus.ACCEPTED) {
      throw new BadRequestException('Assignment is not in accepted status');
    }

    return this.prisma.pickupAssignment.update({
      where: { id: assignmentId },
      data: {
        status: PickupStatus.EN_ROUTE,
        startedAt: new Date(),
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
        volunteer: {
          include: { profile: true },
        },
      },
    });
  }

  async completePickup(assignmentId: string, volunteerId: string) {
    const assignment = await this.prisma.pickupAssignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException('Pickup assignment not found');
    }

    if (assignment.volunteerId !== volunteerId) {
      throw new BadRequestException('You can only complete your own pickups');
    }

    if (assignment.status !== PickupStatus.EN_ROUTE) {
      throw new BadRequestException('Assignment is not in progress');
    }

    return this.prisma.pickupAssignment.update({
      where: { id: assignmentId },
      data: {
        status: PickupStatus.COMPLETED,
        completedAt: new Date(),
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
        volunteer: {
          include: { profile: true },
        },
      },
    });
  }
}
