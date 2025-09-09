import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';
import { AnalyticsService } from './services/analytics.service';
import { ManagementService } from './services/management.service';
import { DatabaseModule } from '../../shared/database/database.module';
import { DonationAnalyticsUpdaterService } from '../analytics/services/donation-analytics-updater.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ClaimsController],
  providers: [
    ClaimsService,
    AnalyticsService,
    ManagementService,
    DonationAnalyticsUpdaterService,
  ],
  exports: [ClaimsService],
})
export class ClaimsModule {}
