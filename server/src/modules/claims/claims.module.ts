import { Module } from '@nestjs/common';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';
import { AnalyticsService } from './services/analytics.service';
import { ManagementService } from './services/management.service';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ClaimsController],
  providers: [
    ClaimsService,
    AnalyticsService,
    ManagementService,
  ],
  exports: [ClaimsService],
})
export class ClaimsModule {} 