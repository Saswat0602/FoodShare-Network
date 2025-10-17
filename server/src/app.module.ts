import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './shared/database/database.module';
import { SanitizationMiddleware } from './shared/security/middleware/sanitization.middleware';

// Core modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DonationsModule } from './modules/donations/donations.module';
import { ClaimsModule } from './modules/claims/claims.module';
import { PickupsModule } from './modules/pickups/pickups.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SearchModule } from './modules/search/search.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { VerificationModule } from './modules/verification/verification.module';
import { AdminModule } from './modules/admin/admin.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
// import { WebSocketModule } from './modules/websocket/websocket.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { MatchingModule } from './modules/matching/matching.module';
import { SustainabilityModule } from './modules/sustainability/sustainability.module';
import { MailModule } from './modules/mail/mail.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 1000, // 1 second
        limit: 500, // 500 requests per second (30,000 per minute)
      },
      {
        name: 'auth',
        ttl: 1000, // 1 second
        limit: 50, // 50 auth requests per second (3,000 per minute)
      },
      {
        name: 'upload',
        ttl: 1000, // 1 second
        limit: 100, // 100 uploads per second (6,000 per minute)
      },
      {
        name: 'search',
        ttl: 1000, // 1 second
        limit: 200, // 200 searches per second (12,000 per minute)
      },
      {
        name: 'strict',
        ttl: 1000, // 1 second
        limit: 20, // 20 requests per second for very sensitive endpoints (1,200 per minute)
      },
    ]),
    ScheduleModule.forRoot(),
    DatabaseModule,

    // All modules
    AuthModule,
    UsersModule,
    DonationsModule,
    ClaimsModule,
    PickupsModule,
    RatingsModule,
    NotificationsModule,
    ReportsModule,
    SearchModule,
    UploadsModule,
    VerificationModule,
    AdminModule,
    AnalyticsModule,
    MailModule,
    // WebSocketModule,
    GamificationModule,
    MatchingModule,
    SustainabilityModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply sanitization middleware to all routes
    consumer.apply(SanitizationMiddleware).forRoutes('*');
  }
}
