import { Module } from '@nestjs/common';
import { DonationsController } from './donations.controller';
import { DonationsService } from './donations.service';
import { SearchService } from './services/search.service';
import { MatchingService } from './services/matching.service';
import { AnalyticsService } from './services/analytics.service';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [DonationsController],
  providers: [
    DonationsService,
    SearchService,
    MatchingService,
    AnalyticsService,
  ],
  exports: [DonationsService],
})
export class DonationsModule {}
