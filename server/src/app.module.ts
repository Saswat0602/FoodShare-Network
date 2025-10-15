import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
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
        ttl: 60000,
        limit: 100,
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
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply sanitization middleware to all routes
    consumer.apply(SanitizationMiddleware).forRoutes('*');
  }
}
