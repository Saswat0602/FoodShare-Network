import { Module } from '@nestjs/common';
import { DonationsController } from './donations.controller';
import { DonationsService } from './donations.service';
import { SearchService } from './services/search.service';
import { MatchingService } from './services/matching.service';
import { AnalyticsService } from './services/analytics.service';
import { DatabaseModule } from '../../shared/database/database.module';
import { DonationAnalyticsUpdaterService } from '../analytics/services/donation-analytics-updater.service';

@Module({
  imports: [DatabaseModule],
  controllers: [DonationsController],
  providers: [
    DonationsService,
    SearchService,
    MatchingService,
    AnalyticsService,
    DonationAnalyticsUpdaterService,
  ],
  exports: [DonationsService],
})
export class DonationsModule {}
