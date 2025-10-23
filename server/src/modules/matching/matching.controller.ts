import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MatchingService } from './matching.service';
import { MatchingPreferencesService } from './matching-preferences.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateAvailabilityAlertDto } from './dto/create-availability-alert.dto';
import { UpdateAvailabilityAlertDto } from './dto/update-availability-alert.dto';
import { MatchingPreferencesDto } from './dto/matching-preferences.dto';
import { CreateMatchingPreferencesDto, UpdateMatchingPreferencesDto } from './dto/matching-preferences.dto';
import { MatchingFiltersDto } from './dto/matching-filters.dto';
import { MatchFeedbackDto } from './dto/match-feedback.dto';

@ApiTags('Matching')
@Controller('matching')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchingController {
  constructor(
    private readonly matchingService: MatchingService,
    private readonly matchingPreferencesService: MatchingPreferencesService
  ) {}

  @Post('smart-matches')
  @ApiOperation({ summary: 'Get smart matches based on preferences' })
  @ApiResponse({
    status: 200,
    description: 'Smart matches retrieved successfully',
  })
  async getSmartMatches(@Request() req: AuthenticatedRequest, @Body() preferences: any) {
    return this.matchingService.getSmartMatches(req.user.id, preferences);
  }

  @Get('personalized-recommendations')
  @ApiOperation({ summary: 'Get personalized recommendations' })
  @ApiResponse({
    status: 200,
    description: 'Personalized recommendations retrieved successfully',
  })
  async getPersonalizedRecommendations(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getPersonalizedRecommendations(req.user.id);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search matches with filters' })
  @ApiResponse({
    status: 200,
    description: 'Matches search completed successfully',
  })
  async searchMatches(@Request() req: AuthenticatedRequest, @Query() filters: MatchingFiltersDto) {
    return this.matchingService.searchMatches(req.user.id, filters);
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get matching insights' })
  @ApiResponse({
    status: 200,
    description: 'Matching insights retrieved successfully',
  })
  async getMatchingInsights(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingInsights(req.user.id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get matching statistics' })
  @ApiResponse({
    status: 200,
    description: 'Matching statistics retrieved successfully',
  })
  async getMatchingStats(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingStats(req.user.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get matching history' })
  @ApiResponse({
    status: 200,
    description: 'Matching history retrieved successfully',
  })
  async getMatchingHistory(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingHistory(req.user.id);
  }

  // Availability Alerts
  @Get('availability-alerts')
  @ApiOperation({ summary: 'Get availability alerts' })
  @ApiResponse({
    status: 200,
    description: 'Availability alerts retrieved successfully',
  })
  async getAvailabilityAlerts(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getAvailabilityAlerts(req.user.id);
  }

  @Post('availability-alerts')
  @ApiOperation({ summary: 'Create availability alert' })
  @ApiResponse({
    status: 201,
    description: 'Availability alert created successfully',
  })
  async createAvailabilityAlert(
    @Request() req: AuthenticatedRequest,
    @Body() alertDto: CreateAvailabilityAlertDto,
  ) {
    return this.matchingService.createAvailabilityAlert(req.user.id, alertDto);
  }

  @Put('availability-alerts/:alertId')
  @ApiOperation({ summary: 'Update availability alert' })
  @ApiResponse({
    status: 200,
    description: 'Availability alert updated successfully',
  })
  async updateAvailabilityAlert(
    @Request() req: AuthenticatedRequest,
    @Param('alertId') alertId: string,
    @Body() updateDto: UpdateAvailabilityAlertDto,
  ) {
    return this.matchingService.updateAvailabilityAlert(
      req.user.id,
      alertId,
      updateDto,
    );
  }

  @Delete('availability-alerts/:alertId')
  @ApiOperation({ summary: 'Delete availability alert' })
  @ApiResponse({
    status: 200,
    description: 'Availability alert deleted successfully',
  })
  async deleteAvailabilityAlert(
    @Request() req: AuthenticatedRequest,
    @Param('alertId') alertId: string,
  ) {
    return this.matchingService.deleteAvailabilityAlert(req.user.id, alertId);
  }

  // Matching Preferences
  @Get('preferences')
  @ApiOperation({ summary: 'Get matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences retrieved successfully',
  })
  async getMatchingPreferences(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingPreferences(req.user.id);
  }

  @Put('preferences')
  @ApiOperation({ summary: 'Update matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences updated successfully',
  })
  async updateMatchingPreferences(
    @Request() req: AuthenticatedRequest,
    @Body() preferencesDto: MatchingPreferencesDto,
  ) {
    return this.matchingService.updateMatchingPreferences(
      req.user.id,
      preferencesDto,
    );
  }

  @Post('preferences/reset')
  @ApiOperation({ summary: 'Reset matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences reset successfully',
  })
  async resetMatchingPreferences(@Request() req: AuthenticatedRequest) {
    return this.matchingService.resetMatchingPreferences(req.user.id);
  }

  // Matching Settings
  @Get('settings')
  @ApiOperation({ summary: 'Get matching settings' })
  @ApiResponse({
    status: 200,
    description: 'Matching settings retrieved successfully',
  })
  async getMatchingSettings(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingSettings(req.user.id);
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update matching settings' })
  @ApiResponse({
    status: 200,
    description: 'Matching settings updated successfully',
  })
  async updateMatchingSettings(@Request() req: AuthenticatedRequest, @Body() settings: any) {
    return this.matchingService.updateMatchingSettings(req.user.id, settings);
  }

  // Matching Reports
  @Post('reports/generate')
  @ApiOperation({ summary: 'Generate matching report' })
  @ApiResponse({
    status: 200,
    description: 'Matching report generated successfully',
  })
  async generateMatchingReport(
    @Request() req: AuthenticatedRequest,
    @Body() period: { startDate: string; endDate: string },
  ) {
    return this.matchingService.generateMatchingReport(req.user.id, period);
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get matching reports' })
  @ApiResponse({
    status: 200,
    description: 'Matching reports retrieved successfully',
  })
  async getMatchingReports(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingReports(req.user.id);
  }

  @Get('reports/download/:reportId')
  @ApiOperation({ summary: 'Download matching report' })
  @ApiResponse({
    status: 200,
    description: 'Matching report downloaded successfully',
  })
  async downloadMatchingReport(
    @Request() req: AuthenticatedRequest,
    @Param('reportId') reportId: string,
  ) {
    return this.matchingService.downloadMatchingReport(req.user.id, reportId);
  }

  // Real-time Matching
  @Get('live-matches')
  @ApiOperation({ summary: 'Get live matches' })
  @ApiResponse({
    status: 200,
    description: 'Live matches retrieved successfully',
  })
  async getLiveMatches(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getLiveMatches(req.user.id);
  }

  // Match Actions
  @Post('like/:donationId')
  @ApiOperation({ summary: 'Like a match' })
  @ApiResponse({ status: 200, description: 'Match liked successfully' })
  async likeMatch(@Request() req: AuthenticatedRequest, @Param('donationId') donationId: string) {
    return this.matchingService.likeMatch(req.user.id, donationId);
  }

  @Delete('like/:donationId')
  @ApiOperation({ summary: 'Unlike a match' })
  @ApiResponse({ status: 200, description: 'Match unliked successfully' })
  async unlikeMatch(@Request() req: AuthenticatedRequest, @Param('donationId') donationId: string) {
    return this.matchingService.unlikeMatch(req.user.id, donationId);
  }

  @Post('save/:donationId')
  @ApiOperation({ summary: 'Save a match' })
  @ApiResponse({ status: 200, description: 'Match saved successfully' })
  async saveMatch(@Request() req: AuthenticatedRequest, @Param('donationId') donationId: string) {
    return this.matchingService.saveMatch(req.user.id, donationId);
  }

  @Delete('save/:donationId')
  @ApiOperation({ summary: 'Unsave a match' })
  @ApiResponse({ status: 200, description: 'Match unsaved successfully' })
  async unsaveMatch(@Request() req: AuthenticatedRequest, @Param('donationId') donationId: string) {
    return this.matchingService.unsaveMatch(req.user.id, donationId);
  }

  @Get('saved-matches')
  @ApiOperation({ summary: 'Get saved matches' })
  @ApiResponse({
    status: 200,
    description: 'Saved matches retrieved successfully',
  })
  async getSavedMatches(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getSavedMatches(req.user.id);
  }

  // Match Feedback
  @Post('feedback/:donationId')
  @ApiOperation({ summary: 'Provide match feedback' })
  @ApiResponse({
    status: 200,
    description: 'Match feedback provided successfully',
  })
  async provideMatchFeedback(
    @Request() req: AuthenticatedRequest,
    @Param('donationId') donationId: string,
    @Body() feedbackDto: MatchFeedbackDto,
  ) {
    return this.matchingService.provideMatchFeedback(
      req.user.id,
      donationId,
      feedbackDto,
    );
  }

  // Match Learning
  @Post('improve')
  @ApiOperation({ summary: 'Improve matching algorithm' })
  @ApiResponse({
    status: 200,
    description: 'Matching algorithm improved successfully',
  })
  async improveMatching(@Request() req: AuthenticatedRequest) {
    return this.matchingService.improveMatching(req.user.id);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get matching suggestions' })
  @ApiResponse({
    status: 200,
    description: 'Matching suggestions retrieved successfully',
  })
  async getMatchingSuggestions(@Request() req: AuthenticatedRequest) {
    return this.matchingService.getMatchingSuggestions(req.user.id);
  }

  // ============================================
  // MATCHING PREFERENCES
  // ============================================

  @Get('preferences')
  @ApiOperation({ summary: 'Get user matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences retrieved successfully',
  })
  async getMatchingPreferences(@Request() req: AuthenticatedRequest) {
    return this.matchingPreferencesService.getMatchingPreferences(req.user.id);
  }

  @Post('preferences')
  @ApiOperation({ summary: 'Create user matching preferences' })
  @ApiResponse({
    status: 201,
    description: 'Matching preferences created successfully',
  })
  async createMatchingPreferences(
    @Request() req: AuthenticatedRequest,
    @Body() dto: CreateMatchingPreferencesDto,
  ) {
    return this.matchingPreferencesService.createMatchingPreferences(req.user.id, dto);
  }

  @Put('preferences')
  @ApiOperation({ summary: 'Update user matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences updated successfully',
  })
  async updateMatchingPreferences(
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdateMatchingPreferencesDto,
  ) {
    return this.matchingPreferencesService.updateMatchingPreferences(req.user.id, dto);
  }

  @Delete('preferences')
  @ApiOperation({ summary: 'Delete user matching preferences' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences deleted successfully',
  })
  async deleteMatchingPreferences(@Request() req: AuthenticatedRequest) {
    return this.matchingPreferencesService.deleteMatchingPreferences(req.user.id);
  }

  @Post('preferences/reset')
  @ApiOperation({ summary: 'Reset user matching preferences to default' })
  @ApiResponse({
    status: 200,
    description: 'Matching preferences reset successfully',
  })
  async resetMatchingPreferences(@Request() req: AuthenticatedRequest) {
    return this.matchingPreferencesService.resetMatchingPreferences(req.user.id);
  }
}
