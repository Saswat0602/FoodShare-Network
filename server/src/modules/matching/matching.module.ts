import { Module } from '@nestjs/common';
import { MatchingController } from './matching.controller';
import { MatchingService } from './matching.service';
import { SmartMatchingService } from './services/smart-matching.service';
import { AvailabilityAlertsService } from './services/availability-alerts.service';
import { MatchingPreferencesService } from './services/matching-preferences.service';
import { MatchingActionsService } from './services/matching-actions.service';
import { PrismaService } from '../../shared/database/prisma.service';

@Module({
  controllers: [MatchingController],
  providers: [
    MatchingService,
    SmartMatchingService,
    AvailabilityAlertsService,
    MatchingPreferencesService,
    MatchingActionsService,
    PrismaService,
  ],
  exports: [MatchingService],
})
export class MatchingModule {}
