import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { BaseService } from '../base/base.service';
import { HandleErrors, LogExecution, RetryWithBackoff } from '../decorators/error-handler.decorator';
import { ErrorHandlerUtil } from '../utils/error-handler.util';
import { 
  ValidationError, 
  AuthorizationError,
  BusinessLogicError 
} from '../errors/custom-errors';

/**
 * Example service demonstrating proper error handling patterns
 * 
 * This service shows:
 * - How to extend BaseService
 * - How to use error handling decorators
 * - How to use error handling utilities
 * - How to validate and throw proper errors
 * - How to log operations
 * 
 * @example
 * // In your own service:
 * @Injectable()
 * export class YourService extends BaseService {
 *   protected readonly logger = new Logger(YourService.name);
 *   protected readonly serviceName = 'YourService';
 *   
 *   // Your methods here following the patterns below
 * }
 */
@Injectable()
export class ExampleService extends BaseService {
  protected readonly logger = new Logger(ExampleService.name);
  protected readonly serviceName = 'ExampleService';

  constructor(private prisma: PrismaService) {
    super();
  }

  /**
   * Example 1: Simple CRUD with error handling
   */
  @HandleErrors('ExampleService.getById')
  async getById(id: string) {
    // Uses base service method - automatically throws ResourceNotFoundError if not found
    return this.findByIdOrFail(this.prisma, 'user', id, {
      profile: true,
      addresses: true,
    });
  }

  /**
   * Example 2: Create with validation
   */
  @HandleErrors('ExampleService.create')
  @LogExecution('ExampleService.create')
  async create(data: any) {
    // Validate required fields
    this.validateRequired(data.email, 'email');
    this.validateRequired(data.password, 'password');
    this.validateLength(data.password, 8, 100, 'password');

    // Check if already exists
    await this.ensureDoesNotExist(
      this.prisma,
      'user',
      { email: data.email },
      'User with this email'
    );

    // Create with Prisma error handling
    return this.executePrisma(
      async () => this.prisma.user.create({ data }),
      'create'
    );
  }

  /**
   * Example 3: Update with ownership validation
   */
  @HandleErrors('ExampleService.update')
  async update(id: string, userId: string, data: any) {
    // Find resource or throw 404
    const resource = await this.findByIdOrFail(this.prisma, 'donation', id);

    // Validate ownership (throws 403 if not owner)
    this.validateOwnership(resource.donorId, userId, 'donation');

    // Validate status
    ErrorHandlerUtil.assert(
      resource.status === 'ACTIVE',
      'business',
      'Can only update active donations',
      { status: resource.status }
    );

    // Update with error handling
    return this.executePrisma(
      async () => this.prisma.donation.update({
        where: { id },
        data,
      }),
      'update'
    );
  }

  /**
   * Example 4: Delete with soft delete
   */
  @HandleErrors('ExampleService.delete')
  async delete(id: string, userId: string) {
    const resource = await this.findByIdOrFail(this.prisma, 'donation', id);
    this.validateOwnership(resource.donorId, userId);

    // Soft delete
    return this.executePrisma(
      async () => this.prisma.donation.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          expiredAt: new Date(),
        },
      }),
      'delete'
    );
  }

  /**
   * Example 5: List with pagination
   */
  @HandleErrors('ExampleService.list')
  async list(page: number = 1, limit: number = 20) {
    // Validate pagination params
    this.validateRange(page, 1, 1000, 'page');
    this.validateRange(limit, 1, 100, 'limit');

    const skip = (page - 1) * limit;

    // Get data with error handling
    const [data, total] = await this.executePrisma(
      async () => Promise.all([
        this.prisma.donation.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.donation.count(),
      ]),
      'list'
    );

    // Use base service pagination helper
    return this.paginate(data, page, limit, total);
  }

  /**
   * Example 6: External service call with retry
   */
  @RetryWithBackoff(3, 1000, 'ExampleService.callExternalAPI')
  async callExternalAPI(data: any) {
    try {
      // Simulate external API call
      const response = await fetch('https://api.example.com/data', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      // Transform to external service error
      ErrorHandlerUtil.handleExternalError(
        error,
        'ExampleAPI',
        'postData'
      );
    }
  }

  /**
   * Example 7: Complex business logic
   */
  @HandleErrors('ExampleService.claimDonation')
  async claimDonation(donationId: string, claimantId: string) {
    // Find donation
    const donation = await this.findByIdOrFail(
      this.prisma,
      'donation',
      donationId,
    );

    // Business logic validations
    ErrorHandlerUtil.assert(
      donation.status === 'ACTIVE',
      'business',
      'Donation is not available',
      { status: donation.status }
    );

    ErrorHandlerUtil.assert(
      donation.donorId !== claimantId,
      'business',
      'Cannot claim your own donation',
    );

    ErrorHandlerUtil.assert(
      new Date(donation.availableUntil) > new Date(),
      'business',
      'Donation availability period has ended',
    );

    // Create claim
    return this.executePrisma(
      async () => this.prisma.claim.create({
        data: {
          donationId,
          claimantId,
          status: 'PENDING',
        },
      }),
      'claimDonation'
    );
  }

  /**
   * Example 8: Batch operations with error collection
   */
  @HandleErrors('ExampleService.batchUpdate')
  async batchUpdate(ids: string[], data: any) {
    this.validateNotEmpty(ids, 'ids');

    const results = [];
    const errors = [];

    for (const id of ids) {
      try {
        const result = await this.executePrisma(
          async () => this.prisma.donation.update({
            where: { id },
            data,
          }),
          'batchUpdate.single'
        );
        results.push(result);
      } catch (error) {
        errors.push({ id, error: error.message });
        this.logError(error, 'batchUpdate.single', { id });
      }
    }

    this.logOperation('batchUpdate', {
      total: ids.length,
      succeeded: results.length,
      failed: errors.length,
    });

    return {
      succeeded: results,
      failed: errors,
      summary: {
        total: ids.length,
        succeeded: results.length,
        failed: errors.length,
      },
    };
  }

  /**
   * Example 9: Transaction with rollback
   */
  @HandleErrors('ExampleService.transaction')
  async complexTransaction(data: any) {
    return this.executePrisma(
      async () => {
        return this.prisma.$transaction(async (tx) => {
          // All operations in transaction
          const user = await tx.user.create({ data: data.user });
          const profile = await tx.userProfile.create({
            data: { ...data.profile, userId: user.id },
          });
          const address = await tx.address.create({
            data: { ...data.address, userId: user.id },
          });

          return { user, profile, address };
        });
      },
      'complexTransaction'
    );
  }

  /**
   * Example 10: Conditional error handling
   */
  @HandleErrors('ExampleService.conditionalOperation')
  async conditionalOperation(id: string, userId: string, action: string) {
    const resource = await this.findByIdOrFail(this.prisma, 'donation', id);

    // Different validations based on action
    switch (action) {
      case 'claim':
        ErrorHandlerUtil.assert(
          resource.status === 'ACTIVE',
          'business',
          'Can only claim active donations'
        );
        break;

      case 'cancel':
        this.validateOwnership(resource.donorId, userId);
        ErrorHandlerUtil.assert(
          resource.status !== 'COMPLETED',
          'business',
          'Cannot cancel completed donations'
        );
        break;

      case 'update':
        this.validateOwnership(resource.donorId, userId);
        break;

      default:
        throw new ValidationError('Invalid action', { action });
    }

    // Perform operation
    return this.executePrisma(
      async () => this.prisma.donation.update({
        where: { id },
        data: { status: this.getNewStatus(action) },
      }),
      'conditionalOperation'
    );
  }

  private getNewStatus(action: string): string {
    const statusMap: Record<string, string> = {
      claim: 'CLAIMED',
      cancel: 'CANCELLED',
      update: 'ACTIVE',
    };
    return statusMap[action] || 'ACTIVE';
  }
}

