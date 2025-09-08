import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import {
  UserManagementQueryDto,
  UpdateUserStatusDto,
  AdminUserDto,
  UserManagementResponseDto,
} from '../dto/user-management.dto';

@Injectable()
export class AdminUserManagementService {
  constructor(private prisma: PrismaService) {}

  async getUsers(
    query: UserManagementQueryDto,
  ): Promise<UserManagementResponseDto> {
    const {
      page = 1,
      limit = 10,
      role,
      userType,
      verificationStatus,
      isActive,
      search,
    } = query;
    const offset = (page - 1) * limit;

    const whereClause: any = {};

    if (role) {
      whereClause.role = role;
    }

    if (userType) {
      whereClause.userType = userType;
    }

    if (verificationStatus) {
      whereClause.verificationStatus = verificationStatus;
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive;
    }

    if (search) {
      whereClause.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { firstName: { contains: search, mode: 'insensitive' } } },
        { profile: { lastName: { contains: search, mode: 'insensitive' } } },
        {
          profile: {
            organizationName: { contains: search, mode: 'insensitive' },
          },
        },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: whereClause,
        include: {
          profile: {
            select: {
              firstName: true,
              lastName: true,
              organizationName: true,
              totalDonations: true,
              totalClaims: true,
              impactScore: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      this.prisma.user.count({ where: whereClause }),
    ]);

    const formattedUsers: AdminUserDto[] = users.map((user) => ({
      id: user.id,
      email: user.email,
      role: user.role,
      userType: user.userType,
      isActive: user.isActive,
      isVerified: user.isVerified,
      verificationStatus: user.verificationStatus,
      profile: user.profile
        ? {
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            organizationName: user.profile.organizationName || undefined,
          }
        : undefined,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt || undefined,
      totalDonations: user.profile?.totalDonations || 0,
      totalClaims: user.profile?.totalClaims || 0,
      impactScore: user.profile?.impactScore || 0,
    }));

    return {
      users: formattedUsers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateUserStatus(
    userId: string,
    updateDto: UpdateUserStatusDto,
    adminId: string,
  ): Promise<AdminUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            organizationName: true,
            totalDonations: true,
            totalClaims: true,
            impactScore: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent admin from changing their own role or deactivating themselves
    if (userId === adminId) {
      if (updateDto.role || updateDto.isActive === false) {
        throw new BadRequestException(
          'Cannot change your own role or deactivate your own account',
        );
      }
    }

    // Log the changes for audit trail
    const changes: string[] = [];
    if (
      updateDto.isActive !== undefined &&
      updateDto.isActive !== user.isActive
    ) {
      changes.push(
        `status: ${user.isActive ? 'active' : 'inactive'} → ${updateDto.isActive ? 'active' : 'inactive'}`,
      );
    }
    if (
      updateDto.isVerified !== undefined &&
      updateDto.isVerified !== user.isVerified
    ) {
      changes.push(
        `verification: ${user.isVerified ? 'verified' : 'unverified'} → ${updateDto.isVerified ? 'verified' : 'unverified'}`,
      );
    }
    if (
      updateDto.verificationStatus &&
      updateDto.verificationStatus !== user.verificationStatus
    ) {
      changes.push(
        `verification status: ${user.verificationStatus} → ${updateDto.verificationStatus}`,
      );
    }
    if (updateDto.role && updateDto.role !== user.role) {
      changes.push(`role: ${user.role} → ${updateDto.role}`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateDto,
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            organizationName: true,
            totalDonations: true,
            totalClaims: true,
            impactScore: true,
          },
        },
      },
    });

    // Create activity log
    if (changes.length > 0) {
      await this.prisma.activityLog.create({
        data: {
          userId: adminId,
          action: 'USER_STATUS_UPDATED',
          description: `Updated user ${user.email}: ${changes.join(', ')}`,
          entity: 'user',
          metadata: {
            targetUserId: userId,
            changes: updateDto,
            previousValues: {
              isActive: user.isActive,
              isVerified: user.isVerified,
              verificationStatus: user.verificationStatus,
              role: user.role,
            },
          },
        },
      });

      // Send notification to the user about status changes
      await this.sendUserStatusNotification(userId, updateDto, adminId);
    }

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      userType: updatedUser.userType,
      isActive: updatedUser.isActive,
      isVerified: updatedUser.isVerified,
      verificationStatus: updatedUser.verificationStatus,
      profile: updatedUser.profile
        ? {
            firstName: updatedUser.profile.firstName,
            lastName: updatedUser.profile.lastName,
            organizationName: updatedUser.profile.organizationName || undefined,
          }
        : undefined,
      createdAt: updatedUser.createdAt,
      lastLoginAt: updatedUser.lastLoginAt || undefined,
      totalDonations: updatedUser.profile?.totalDonations || 0,
      totalClaims: updatedUser.profile?.totalClaims || 0,
      impactScore: updatedUser.profile?.impactScore || 0,
    };
  }

  async deleteUser(userId: string, adminId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent admin from deleting themselves
    if (userId === adminId) {
      throw new BadRequestException('Cannot delete your own account');
    }

    // Prevent deletion of other admin users (optional business rule)
    if (user.role === 'ADMIN') {
      throw new BadRequestException('Cannot delete admin users');
    }

    // Soft delete by deactivating instead of hard delete to preserve data integrity
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        email: `deleted_${Date.now()}_${user.email}`, // Prevent email conflicts
      },
    });

    // Log the deletion
    await this.prisma.activityLog.create({
      data: {
        userId: adminId,
        action: 'USER_DELETED',
        description: `Deleted user: ${user.email}`,
        entity: 'user',
        metadata: {
          deletedUserId: userId,
          deletedUserEmail: user.email,
          deletedUserRole: user.role,
        },
      },
    });
  }

  async getUserById(userId: string): Promise<AdminUserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: {
          select: {
            firstName: true,
            lastName: true,
            organizationName: true,
            totalDonations: true,
            totalClaims: true,
            impactScore: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      userType: user.userType,
      isActive: user.isActive,
      isVerified: user.isVerified,
      verificationStatus: user.verificationStatus,
      profile: user.profile
        ? {
            firstName: user.profile.firstName,
            lastName: user.profile.lastName,
            organizationName: user.profile.organizationName || undefined,
          }
        : undefined,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt || undefined,
      totalDonations: user.profile?.totalDonations || 0,
      totalClaims: user.profile?.totalClaims || 0,
      impactScore: user.profile?.impactScore || 0,
    };
  }

  private async sendUserStatusNotification(
    userId: string,
    updates: UpdateUserStatusDto,
    adminId: string,
  ): Promise<void> {
    let title = '';
    let message = '';

    if (updates.isVerified === true) {
      title = 'Account Verified';
      message =
        'Your account has been verified by an administrator. You now have full access to all platform features.';
    } else if (updates.isVerified === false) {
      title = 'Account Verification Revoked';
      message =
        'Your account verification has been revoked by an administrator. Some features may be limited.';
    } else if (updates.isActive === false) {
      title = 'Account Deactivated';
      message =
        'Your account has been deactivated by an administrator. Please contact support if you believe this is an error.';
    } else if (updates.isActive === true) {
      title = 'Account Reactivated';
      message =
        'Your account has been reactivated by an administrator. Welcome back!';
    }

    if (title && message) {
      await this.prisma.notification.create({
        data: {
          userId,
          type: 'VERIFICATION_STATUS',
          priority: 'HIGH',
          title,
          message,
          isRead: false,
          data: {
            source: 'admin_action',
            adminId,
            updates,
          },
        },
      });
    }
  }

  async createUser(createUserDto: any, adminId: string) {
    const {
      email,
      password,
      role,
      userType,
      firstName,
      lastName,
      displayName,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      organizationName,
      organizationType,
      website,
      description,
      isActive = true,
    } = createUserDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        password, // In production, this should be hashed
        role: role || 'DONOR',
        userType: userType || 'INDIVIDUAL',
        isActive,
        profile: {
          create: {
            firstName,
            lastName,
            displayName: displayName || `${firstName} ${lastName}`,
            organizationName,
            website,
            contactPhone: phone,
            contactEmail: email,
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Create notification for the new user
    await this.prisma.notification.create({
      data: {
        userId: user.id,
        type: 'SYSTEM_ANNOUNCEMENT',
        priority: 'HIGH',
        title: 'Account Created',
        message:
          'Your account has been created by an administrator. Welcome to FoodShare Network!',
        isRead: false,
        data: {
          source: 'admin_action',
          adminId,
        },
      },
    });

    return {
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        userType: user.userType,
        isActive: user.isActive,
        profile: user.profile,
        createdAt: user.createdAt,
      },
    };
  }

  async updateUser(id: string, updateUserDto: any, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const {
      email,
      role,
      userType,
      isActive,
      verificationStatus,
      firstName,
      lastName,
      displayName,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      organizationName,
      organizationType,
      website,
      description,
    } = updateUserDto;

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        ...(email && { email }),
        ...(role && { role }),
        ...(userType && { userType }),
        ...(isActive !== undefined && { isActive }),
        ...(verificationStatus && { verificationStatus }),
        ...(user.profile && {
          profile: {
            update: {
              ...(firstName && { firstName }),
              ...(lastName && { lastName }),
              ...(displayName && { displayName }),
              ...(phone && { contactPhone: phone }),
              ...(organizationName && { organizationName }),
              ...(website && { website }),
            },
          },
        }),
      },
      include: {
        profile: true,
      },
    });

    // Create notification for the user
    await this.prisma.notification.create({
      data: {
        userId: id,
        type: 'SYSTEM_ANNOUNCEMENT',
        priority: 'MEDIUM',
        title: 'Profile Updated',
        message: 'Your profile has been updated by an administrator.',
        isRead: false,
        data: {
          source: 'admin_action',
          adminId,
          updates: updateUserDto,
        },
      },
    });

    return {
      message: 'User updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        userType: updatedUser.userType,
        isActive: updatedUser.isActive,
        verificationStatus: updatedUser.verificationStatus,
        profile: updatedUser.profile,
        updatedAt: updatedUser.updatedAt,
      },
    };
  }
}
