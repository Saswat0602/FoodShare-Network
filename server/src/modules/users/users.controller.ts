import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

// Interface for authenticated request
interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Request() req: AuthenticatedRequest) {
    return this.usersService.findById(req.user.id);
  }

  @Put('profile')
  async updateProfile(
    @Request() req: AuthenticatedRequest,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Get('profile/:userId/public')
  async getPublicProfile(@Param('userId') userId: string) {
    return this.usersService.getPublicProfile(userId);
  }

  @Get('analytics')
  async getUserAnalytics(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserAnalytics(req.user.id);
  }

  @Get('donations')
  async getUserDonations(
    @Request() req: AuthenticatedRequest,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const filters = {
      status,
      category,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    };
    return this.usersService.getUserDonations(req.user.id, filters);
  }

  @Get('claims')
  async getUserClaims(
    @Request() req: AuthenticatedRequest,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const filters = {
      status,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    };
    return this.usersService.getUserClaims(req.user.id, filters);
  }

  @Get('addresses')
  async getUserAddresses(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserAddresses(req.user.id);
  }

  @Post('addresses')
  async addAddress(
    @Request() req: AuthenticatedRequest,
    @Body() createAddressDto: CreateAddressDto,
  ) {
    return this.usersService.addAddress(req.user.id, createAddressDto);
  }

  // Update an existing address
  @Put('addresses/:addressId')
  async updateAddress(
    @Request() req: AuthenticatedRequest,
    @Param('addressId') addressId: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.usersService.updateAddress(
      req.user.id,
      addressId,
      updateAddressDto,
    );
  }

  // Delete an address
  @Delete('addresses/:addressId')
  async deleteAddress(
    @Request() req: AuthenticatedRequest,
    @Param('addressId') addressId: string,
  ) {
    return this.usersService.deleteAddress(req.user.id, addressId);
  }

  // NEW: Achievement endpoints
  @Get('achievements')
  async getUserAchievements(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserAchievements(req.user.id);
  }

  // NEW: Badge endpoints
  @Get('badges')
  async getUserBadges(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserBadges(req.user.id);
  }

  // NEW: Role management endpoints
  @ApiOperation({ summary: 'Get available roles for user to change to' })
  @ApiResponse({
    status: 200,
    description: 'Returns current role and available roles with descriptions',
  })
  @Get('roles/available')
  async getAvailableRoles(@Request() req: AuthenticatedRequest) {
    return this.usersService.getAvailableRoles(req.user.id);
  }

  @ApiOperation({ summary: 'Change user role' })
  @ApiResponse({
    status: 200,
    description: 'Role changed successfully with updated user data',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid role change request',
  })
  @Put('roles/change')
  async changeRole(
    @Request() req: AuthenticatedRequest,
    @Body() changeRoleDto: ChangeRoleDto,
  ) {
    return this.usersService.changeRole(req.user.id, changeRoleDto);
  }

  // NEW: Streak endpoints
  @Get('streaks')
  async getUserStreaks(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserStreaks(req.user.id);
  }

  // NEW: Social connection endpoints
  @Post('follow/:userId')
  async followUser(
    @Request() req: AuthenticatedRequest,
    @Param('userId') userId: string,
  ) {
    return this.usersService.followUser(req.user.id, userId);
  }

  @Delete('follow/:userId')
  async unfollowUser(
    @Request() req: AuthenticatedRequest,
    @Param('userId') userId: string,
  ) {
    return this.usersService.unfollowUser(req.user.id, userId);
  }

  @Get('followers')
  async getFollowers(@Request() req: AuthenticatedRequest) {
    return this.usersService.getFollowers(req.user.id);
  }

  @Get('following')
  async getFollowing(@Request() req: AuthenticatedRequest) {
    return this.usersService.getFollowing(req.user.id);
  }

  @Get('followers/:userId')
  async getUserFollowers(@Param('userId') userId: string) {
    return this.usersService.getFollowers(userId);
  }

  @Get('following/:userId')
  async getUserFollowing(@Param('userId') userId: string) {
    return this.usersService.getFollowing(userId);
  }

  // NEW: Preferences endpoints
  @Get('preferences')
  async getPreferences(@Request() req: AuthenticatedRequest) {
    return this.usersService.getPreferences(req.user.id);
  }

  @Put('preferences')
  async updatePreferences(
    @Request() req: AuthenticatedRequest,
    @Body() preferencesData: any,
  ) {
    return this.usersService.updatePreferences(req.user.id, preferencesData);
  }

  // NEW: Dietary preferences endpoints
  @Get('dietary-preferences')
  async getDietaryPreferences(@Request() req: AuthenticatedRequest) {
    return this.usersService.getDietaryPreferences(req.user.id);
  }

  @Put('dietary-preferences')
  async updateDietaryPreferences(
    @Request() req: AuthenticatedRequest,
    @Body() dietaryData: any,
  ) {
    return this.usersService.updateDietaryPreferences(req.user.id, dietaryData);
  }

  // NEW: Impact stats endpoints
  @Get('impact-stats')
  async getImpactStats(
    @Request() req: AuthenticatedRequest,
    @Query('days') days?: string,
  ) {
    const daysNum = days ? parseInt(days) : 30;
    return this.usersService.getImpactStats(req.user.id, daysNum);
  }

  @Post('impact-stats')
  async addImpactStat(
    @Request() req: AuthenticatedRequest,
    @Body() impactData: any,
  ) {
    return this.usersService.addImpactStat(req.user.id, impactData);
  }

  // Avatar upload endpoint
  @Post('avatar')
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiResponse({ status: 200, description: 'Avatar uploaded successfully' })
  async uploadAvatar(
    @Request() req: AuthenticatedRequest,
    @Body() avatarData: { avatar: string },
  ) {
    return this.usersService.uploadAvatar(req.user.id, avatarData.avatar);
  }

  // NEW: Social Feed endpoints
  @Get('social-feed')
  async getSocialFeed(
    @Request() req: AuthenticatedRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 20;
    return this.usersService.getSocialFeed(req.user.id, pageNum, limitNum);
  }

  @Get('social-recommendations')
  async getSocialRecommendations(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialRecommendations(req.user.id);
  }

  @Get('social-notifications')
  async getSocialNotifications(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialNotifications(req.user.id);
  }

  @Put('social-settings')
  async updateSocialSettings(
    @Request() req: AuthenticatedRequest,
    @Body() settings: any,
  ) {
    return this.usersService.updateSocialSettings(req.user.id, settings);
  }

  @Get('social-stats')
  async getSocialStats(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialStats(req.user.id);
  }

  @Get('social-leaderboard')
  async getSocialLeaderboard(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialLeaderboard(req.user.id);
  }

  @Get('social-challenges')
  async getSocialChallenges(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialChallenges(req.user.id);
  }

  @Get('social-groups')
  async getSocialGroups(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialGroups(req.user.id);
  }

  @Get('social-events')
  async getSocialEvents(@Request() req: AuthenticatedRequest) {
    return this.usersService.getSocialEvents(req.user.id);
  }

  @Post('share-activity')
  async shareActivity(
    @Request() req: AuthenticatedRequest,
    @Body() activityData: any,
  ) {
    return this.usersService.shareActivity(req.user.id, activityData);
  }

  @Get('mutual-followers/:userId')
  async getMutualFollowers(
    @Request() req: AuthenticatedRequest,
    @Param('userId') userId: string,
  ) {
    return this.usersService.getMutualFollowers(req.user.id, userId);
  }

  @Get('me/stats')
  @UseGuards(JwtAuthGuard)
  async getUserStats(@Request() req: AuthenticatedRequest) {
    return this.usersService.getUserStats(req.user.id);
  }
}
