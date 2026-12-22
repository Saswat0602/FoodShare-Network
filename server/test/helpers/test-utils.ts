import { Test, TestingModule, ModuleMetadata } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { PrismaService } from '../../src/shared/database/prisma.service';
import * as request from 'supertest';

/**
 * Test utilities for creating test modules and applications
 */
export class TestUtils {
  /**
   * Create a testing module with common configurations
   */
  static async createTestingModule(
    imports: ModuleMetadata['imports'] = [],
    providers: ModuleMetadata['providers'] = [],
    controllers: ModuleMetadata['controllers'] = [],
  ): Promise<TestingModule> {
    return Test.createTestingModule({
      imports,
      providers,
      controllers,
    }).compile();
  }

  /**
   * Create a NestJS application for E2E testing
   */
  static async createTestApp(module: TestingModule): Promise<INestApplication> {
    const app = module.createNestApplication();

    // Apply the same middleware as production
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    return app;
  }

  /**
   * Clean up database after tests
   */
  static async cleanDatabase(prisma: PrismaService): Promise<void> {
    const tables = [
      'ActivityLog',
      'PickupLog',
      'PickupAssignment',
      'Rating',
      'Report',
      'Notification',
      'Claim',
      'Donation',
      'Address',
      'UserProfile',
      'User',
    ];

    for (const table of tables) {
      try {
        await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE;`);
      } catch (error) {
        console.warn(`Failed to truncate ${table}:`, error.message);
      }
    }
  }

  /**
   * Wait for a specific condition
   */
  static async waitFor(
    condition: () => boolean | Promise<boolean>,
    timeout = 5000,
  ): Promise<void> {
    const startTime = Date.now();
    while (!(await condition())) {
      if (Date.now() - startTime > timeout) {
        throw new Error('Timeout waiting for condition');
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  /**
   * Generate random test data
   */
  static generateRandomEmail(): string {
    return `test-${Math.random().toString(36).substring(7)}@example.com`;
  }

  static generateRandomString(length = 10): string {
    return Math.random()
      .toString(36)
      .substring(2, 2 + length);
  }

  /**
   * Create authenticated request
   */
  static createAuthRequest(app: INestApplication, token: string): request.Test {
    return request(app.getHttpServer()).set('Authorization', `Bearer ${token}`);
  }
}

/**
 * Test data factory for creating consistent test data
 */
export class TestDataFactory {
  static createUserData(overrides = {}) {
    return {
      email: TestUtils.generateRandomEmail(),
      password: 'Test123!@#',
      role: 'DONOR',
      userType: 'INDIVIDUAL',
      profile: {
        firstName: 'Test',
        lastName: 'User',
        displayName: 'Test User',
      },
      ...overrides,
    };
  }

  static createDonationData(userId: string, addressId: string, overrides = {}) {
    return {
      title: 'Test Donation',
      description: 'Test donation description',
      category: 'FRUITS_VEGETABLES',
      quantity: 5,
      unit: 'kg',
      urgency: 'MEDIUM',
      donorId: userId,
      addressId: addressId,
      availableFrom: new Date(),
      availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ...overrides,
    };
  }

  static createClaimData(
    donationId: string,
    claimantId: string,
    overrides = {},
  ) {
    return {
      donationId,
      claimantId,
      scheduledPickupTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      ...overrides,
    };
  }

  static createAddressData(userId: string, overrides = {}) {
    return {
      userId,
      street: '123 Test Street',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'Test Country',
      latitude: 40.7128,
      longitude: -74.006,
      ...overrides,
    };
  }
}
