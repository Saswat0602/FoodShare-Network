import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './shared/database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DonationsModule } from './modules/donations/donations.module';
import { ClaimsModule } from './modules/claims/claims.module';
import { PickupsModule } from './modules/pickups/pickups.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RatingsModule } from './modules/ratings/ratings.module';
import { WebSocketModule } from './modules/websocket/websocket.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SearchModule } from './modules/search/search.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { VerificationModule } from './modules/verification/verification.module';
import { AdminModule } from './modules/admin/admin.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AiModule } from './modules/ai/ai.module';
import { SustainabilityModule } from './modules/sustainability/sustainability.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
    PassportModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    DonationsModule,
    ClaimsModule,
    PickupsModule,
    NotificationsModule,
    RatingsModule,
    WebSocketModule,
    ReportsModule,
    SearchModule,
    UploadsModule,
    VerificationModule,
    AdminModule,
    AnalyticsModule,
    AiModule,
    SustainabilityModule,
    GamificationModule,
  ],
})
export class AppModule {}
