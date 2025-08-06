import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GamificationService } from './gamification.service';

@Controller('api/v1/gamification')
@UseGuards(JwtAuthGuard)
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('achievements/:userId')
  async getUserAchievements(@Param('userId') userId: string) {
    return this.gamificationService.getUserAchievements(userId);
  }

  @Get('badges/:userId')
  async getUserBadges(@Param('userId') userId: string) {
    return this.gamificationService.getUserBadges(userId);
  }

  @Get('streaks/:userId')
  async getUserStreaks(@Param('userId') userId: string) {
    return this.gamificationService.getUserStreaks(userId);
  }

  @Get('leaderboard')
  async getLeaderboard() {
    return this.gamificationService.getLeaderboard();
  }

  @Post('unlock-achievement')
  async unlockAchievement(@Body() data: { userId: string; type: string; title: string; description: string; points?: number }) {
    return this.gamificationService.unlockAchievement(data.userId, data);
  }

  @Post('award-badge')
  async awardBadge(@Body() data: { userId: string; type: string; title: string; description: string; icon: string; color: string }) {
    return this.gamificationService.awardBadge(data.userId, data);
  }
} 