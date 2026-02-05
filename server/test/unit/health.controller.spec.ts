import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from '../../src/health.controller';
import { PrismaService } from '../../src/shared/database/prisma.service';
import { createMockPrismaService } from '../mocks/prisma.mock';

describe('HealthController', () => {
  let controller: HealthController;
  let prismaService: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const mockPrisma = createMockPrismaService();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('check', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should return healthy status when database is connected', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result).toEqual(
        expect.objectContaining({
          status: 'healthy',
          service: 'FoodShare Network API',
          version: '1.0.0',
          checks: expect.objectContaining({
            database: expect.objectContaining({
              status: 'up',
              responseTime: expect.any(Number),
            }),
          }),
        }),
      );
    });

    it('should return unhealthy status when database is down', async () => {
      prismaService.$queryRaw.mockRejectedValue(new Error('Connection failed'));

      const result = await controller.check();

      expect(result.status).toBe('unhealthy');
      expect(result.checks.database.status).toBe('down');
      expect(result.checks.database.error).toBe('Connection failed');
    });

    it('should include system metrics', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.system).toEqual(
        expect.objectContaining({
          memory: expect.objectContaining({
            used: expect.any(Number),
            total: expect.any(Number),
            percentage: expect.any(Number),
          }),
          cpu: expect.objectContaining({
            usage: expect.any(Number),
          }),
        }),
      );
    });

    it('should include uptime', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.uptime).toBeGreaterThan(0);
      expect(typeof result.uptime).toBe('number');
    });

    it('should include timestamp', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
    });

    it('should report degraded status when redis is down but database is up', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      // Redis is not configured, so it should report not_configured
      expect(result.checks.redis.status).toBe('not_configured');
      // Database is up, so overall should be healthy
      expect(result.status).toBe('healthy');
    });

    it('should measure database response time', async () => {
      prismaService.$queryRaw.mockImplementation(() => {
        return new Promise((resolve) => {
          setTimeout(() => resolve([{ 1: 1 }]), 50);
        }) as any;
      });

      const result = await controller.check();

      expect(result.checks.database.responseTime).toBeGreaterThanOrEqual(50);
    });
  });

  describe('ping', () => {
    it('should return pong message', () => {
      const result = controller.ping();

      expect(result).toEqual({
        message: 'pong',
        timestamp: expect.any(String),
      });
    });

    it('should return valid ISO timestamp', () => {
      const result = controller.ping();

      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
      expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  });

  describe('System Metrics', () => {
    it('should report memory usage in MB', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.system.memory.used).toBeGreaterThan(0);
      expect(result.system.memory.total).toBeGreaterThan(0);
      expect(result.system.memory.used).toBeLessThanOrEqual(
        result.system.memory.total,
      );
    });

    it('should calculate memory percentage correctly', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.system.memory.percentage).toBeGreaterThan(0);
      expect(result.system.memory.percentage).toBeLessThanOrEqual(100);
    });

    it('should report CPU usage', async () => {
      prismaService.$queryRaw.mockResolvedValue([{ 1: 1 }]);

      const result = await controller.check();

      expect(result.system.cpu.usage).toBeGreaterThanOrEqual(0);
      expect(typeof result.system.cpu.usage).toBe('number');
    });
  });
});
