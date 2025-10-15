import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Mail API (e2e)', () => {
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

  describe('/api/v1/mail/test (GET)', () => {
    it('should return mail service status', () => {
      return request(app.getHttpServer())
        .get('/api/v1/mail/test')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('message');
        });
    });

    it('should indicate if mail service is configured', () => {
      return request(app.getHttpServer())
        .get('/api/v1/mail/test')
        .expect(200)
        .expect((res) => {
          expect(['ok', 'failed']).toContain(res.body.status);
        });
    });
  });

  describe('/api/v1/mail/send (POST)', () => {
    it('should reject unauthenticated requests', () => {
      return request(app.getHttpServer())
        .post('/api/v1/mail/send')
        .send({
          to: 'test@example.com',
          subject: 'Test',
          template: 'welcome',
          context: {},
        })
        .expect(401);
    });

    it('should validate email format', () => {
      return request(app.getHttpServer())
        .post('/api/v1/mail/send')
        .set('Authorization', 'Bearer fake-token')
        .send({
          to: 'invalid-email',
          subject: 'Test',
          template: 'welcome',
        })
        .expect(400);
    });

    it('should require subject field', () => {
      return request(app.getHttpServer())
        .post('/api/v1/mail/send')
        .set('Authorization', 'Bearer fake-token')
        .send({
          to: 'test@example.com',
          template: 'welcome',
        })
        .expect(400);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid endpoints gracefully', () => {
      return request(app.getHttpServer())
        .get('/api/v1/mail/invalid-endpoint')
        .expect(404);
    });
  });
});

