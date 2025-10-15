import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Health API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/health (GET)', () => {
    it('should return health status', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('timestamp');
          expect(res.body).toHaveProperty('service', 'FoodShare Network API');
          expect(res.body).toHaveProperty('version', '1.0.0');
        });
    });

    it('should include system checks', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body.checks).toHaveProperty('database');
          expect(res.body.checks).toHaveProperty('redis');
        });
    });

    it('should include database status', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body.checks.database).toHaveProperty('status');
          expect(res.body.checks.database).toHaveProperty('responseTime');
        });
    });

    it('should include system metrics', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body.system).toHaveProperty('memory');
          expect(res.body.system).toHaveProperty('cpu');
          expect(res.body.system.memory).toHaveProperty('used');
          expect(res.body.system.memory).toHaveProperty('total');
          expect(res.body.system.memory).toHaveProperty('percentage');
        });
    });

    it('should include uptime', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('uptime');
          expect(typeof res.body.uptime).toBe('number');
          expect(res.body.uptime).toBeGreaterThan(0);
        });
    });
  });

  describe('/health/ping (GET)', () => {
    it('should return pong', () => {
      return request(app.getHttpServer())
        .get('/health/ping')
        .expect(200)
        .expect((res) => {
          expect(res.body).toEqual({
            message: 'pong',
            timestamp: expect.any(String),
          });
        });
    });

    it('should return valid timestamp', () => {
      return request(app.getHttpServer())
        .get('/health/ping')
        .expect(200)
        .expect((res) => {
          const timestamp = new Date(res.body.timestamp);
          expect(timestamp).toBeInstanceOf(Date);
          expect(timestamp.toString()).not.toBe('Invalid Date');
        });
    });
  });

  describe('Performance', () => {
    it('should respond within 1 second', async () => {
      const start = Date.now();
      
      await request(app.getHttpServer())
        .get('/health')
        .expect(200);
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(1000);
    });

    it('ping endpoint should respond within 100ms', async () => {
      const start = Date.now();
      
      await request(app.getHttpServer())
        .get('/health/ping')
        .expect(200);
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100);
    });
  });
});

