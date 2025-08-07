import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { PersonalAnalyticsService } from './services/personal-analytics.service';
import { CommunityAnalyticsService } from './services/community-analytics.service';
import { RealTimeAnalyticsService } from './services/real-time-analytics.service';
import { ReportAnalyticsService } from './services/report-analytics.service';
import { PrismaService } from '../../shared/database/prisma.service';

@Module({
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    PersonalAnalyticsService,
    CommunityAnalyticsService,
    RealTimeAnalyticsService,
    ReportAnalyticsService,
    PrismaService,
  ],
  exports: [AnalyticsService],
})
export class AnalyticsModule {} 