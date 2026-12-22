import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GamificationService } from './gamification.service';
import { UnlockAchievementDto } from './dto/unlock-achievement.dto';
import { AwardBadgeDto } from './dto/award-badge.dto';
import { UpdateStreakDto } from './dto/update-streak.dto';
import { UpdatePointsDto } from './dto/points.dto';

@ApiTags('Gamification')
@Controller('gamification')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  @Get('achievements/:userId')
  @ApiOperation({ summary: 'Get user achievements' })
  @ApiResponse({
    status: 200,
    description: 'User achievements retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserAchievements(@Param('userId') userId: string) {
    return this.gamificationService.getUserAchievements(userId);
  }

  @Post('unlock-achievement')
  @ApiOperation({ summary: 'Unlock an achievement for a user' })
  @ApiResponse({
    status: 201,
    description: 'Achievement unlocked successfully',
  })
  @ApiResponse({ status: 400, description: 'Achievement already unlocked' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async unlockAchievement(
    @Request() req: AuthenticatedRequest,
    @Body() achievementData: UnlockAchievementDto,
  ) {
    return this.gamificationService.unlockAchievement(
      req.user.id,
      achievementData,
    );
  }

  @Get('achievements/:userId/stats')
  @ApiOperation({ summary: 'Get user achievement statistics' })
  @ApiResponse({
    status: 200,
    description: 'Achievement stats retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getAchievementStats(@Param('userId') userId: string) {
    return this.gamificationService.getAchievementStats(userId);
  }

  // ============================================
  // BADGES
  // ============================================

  @Get('badges/:userId')
  @ApiOperation({ summary: 'Get user badges' })
  @ApiResponse({
    status: 200,
    description: 'User badges retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserBadges(@Param('userId') userId: string) {
    return this.gamificationService.getUserBadges(userId);
  }

  @Post('award-badge')
  @ApiOperation({ summary: 'Award a badge to a user' })
  @ApiResponse({ status: 201, description: 'Badge awarded successfully' })
  @ApiResponse({ status: 400, description: 'Badge already awarded' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async awardBadge(
    @Request() req: AuthenticatedRequest,
    @Body() badgeData: AwardBadgeDto,
  ) {
    return this.gamificationService.awardBadge(req.user.id, badgeData);
  }

  @Get('badges/:userId/stats')
  @ApiOperation({ summary: 'Get user badge statistics' })
  @ApiResponse({
    status: 200,
    description: 'Badge stats retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getBadgeStats(@Param('userId') userId: string) {
    return this.gamificationService.getBadgeStats(userId);
  }

  // ============================================
  // STREAKS
  // ============================================

  @Get('streaks/:userId')
  @ApiOperation({ summary: 'Get user streaks' })
  @ApiResponse({
    status: 200,
    description: 'User streaks retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserStreaks(@Param('userId') userId: string) {
    return this.gamificationService.getUserStreaks(userId);
  }

  @Post('streaks/update')
  @ApiOperation({ summary: 'Update user streak' })
  @ApiResponse({ status: 200, description: 'Streak updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateStreak(
    @Request() req: AuthenticatedRequest,
    @Body() streakData: UpdateStreakDto,
  ) {
    return this.gamificationService.updateStreak(req.user.id, streakData);
  }

  @Post('streaks/increment/:type')
  @ApiOperation({ summary: 'Increment user streak for a specific type' })
  @ApiResponse({ status: 200, description: 'Streak incremented successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async incrementStreak(
    @Request() req: AuthenticatedRequest,
    @Param('type') type: string,
  ) {
    return this.gamificationService.incrementStreak(req.user.id, type);
  }

  // ============================================
  // POINTS SYSTEM
  // ============================================

  @Get('points/:userId')
  @ApiOperation({ summary: 'Get user points' })
  @ApiResponse({
    status: 200,
    description: 'User points retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserPoints(@Param('userId') userId: string) {
    return this.gamificationService.getUserPoints(userId);
  }

  @Post('points/update')
  @ApiOperation({ summary: 'Update user points' })
  @ApiResponse({ status: 200, description: 'Points updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid points action' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updatePoints(
    @Request() req: AuthenticatedRequest,
    @Body() pointsData: UpdatePointsDto,
  ) {
    return this.gamificationService.updatePoints(req.user.id, pointsData);
  }

  @Post('points/add')
  @ApiOperation({ summary: 'Add points to user' })
  @ApiResponse({ status: 200, description: 'Points added successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async addPoints(
    @Request() req: AuthenticatedRequest,
    @Body() body: { points: number; reason?: string },
  ) {
    return this.gamificationService.addPoints(
      req.user.id,
      body.points,
      body.reason,
    );
  }

  // ============================================
  // LEADERBOARD
  // ============================================

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get gamification leaderboard' })
  @ApiResponse({
    status: 200,
    description: 'Leaderboard retrieved successfully',
  })
  async getLeaderboard(@Query('limit') limit?: number) {
    return this.gamificationService.getLeaderboard(limit);
  }

  // ============================================
  // CHALLENGES
  // ============================================

  @Get('challenges')
  @ApiOperation({ summary: 'Get available challenges for user' })
  @ApiResponse({
    status: 200,
    description: 'Challenges retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getAvailableChallenges(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getAvailableChallenges(req.user.id);
  }

  // ============================================
  // REWARDS
  // ============================================

  @Get('rewards/:userId')
  @ApiOperation({ summary: 'Get user rewards' })
  @ApiResponse({
    status: 200,
    description: 'User rewards retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getRewards(@Param('userId') userId: string) {
    return this.gamificationService.getRewards(userId);
  }

  // ============================================
  // USER-SPECIFIC ENDPOINTS (for current user)
  // ============================================

  @Get('my-achievements')
  @ApiOperation({ summary: 'Get current user achievements' })
  @ApiResponse({
    status: 200,
    description: 'Achievements retrieved successfully',
  })
  async getMyAchievements(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getUserAchievements(req.user.id);
  }

  @Get('my-badges')
  @ApiOperation({ summary: 'Get current user badges' })
  @ApiResponse({ status: 200, description: 'Badges retrieved successfully' })
  async getMyBadges(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getUserBadges(req.user.id);
  }

  @Get('my-streaks')
  @ApiOperation({ summary: 'Get current user streaks' })
  @ApiResponse({ status: 200, description: 'Streaks retrieved successfully' })
  async getMyStreaks(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getUserStreaks(req.user.id);
  }

  @Get('my-points')
  @ApiOperation({ summary: 'Get current user points' })
  @ApiResponse({ status: 200, description: 'Points retrieved successfully' })
  async getMyPoints(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getUserPoints(req.user.id);
  }

  @Get('my-rewards')
  @ApiOperation({ summary: 'Get current user rewards' })
  @ApiResponse({ status: 200, description: 'Rewards retrieved successfully' })
  async getMyRewards(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getRewards(req.user.id);
  }

  @Get('my-challenges')
  @ApiOperation({ summary: 'Get current user challenges' })
  @ApiResponse({
    status: 200,
    description: 'Challenges retrieved successfully',
  })
  async getMyChallenges(@Request() req: AuthenticatedRequest) {
    return this.gamificationService.getAvailableChallenges(req.user.id);
  }
}
