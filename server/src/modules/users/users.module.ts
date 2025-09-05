import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AnalyticsService } from './services/analytics.service';
import { GamificationService } from './services/gamification.service';
import { SocialService } from './services/social.service';
import { PreferencesService } from './services/preferences.service';
import { ImpactService } from './services/impact.service';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    AnalyticsService,
    GamificationService,
    SocialService,
    PreferencesService,
    ImpactService,
  ],
  exports: [UsersService],
})
export class UsersModule {}
