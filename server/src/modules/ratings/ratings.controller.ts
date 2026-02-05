import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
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
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RatingType } from '@prisma/client';

@ApiTags('Ratings')
@Controller('ratings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new rating' })
  @ApiResponse({ status: 201, description: 'Rating created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createRating(
    @Request() req: AuthenticatedRequest,
    @Body() createRatingDto: CreateRatingDto,
  ) {
    return this.ratingsService.createRating(req.user.id, createRatingDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user ratings' })
  @ApiResponse({ status: 200, description: 'Ratings retrieved successfully' })
  async getUserRatings(
    @Request() req: AuthenticatedRequest,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: RatingType,
    @Query('received') received?: boolean,
  ) {
    return this.ratingsService.getUserRatings(req.user.id, {
      page,
      limit,
      type,
      received,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user rating statistics' })
  @ApiResponse({
    status: 200,
    description: 'Rating statistics retrieved successfully',
  })
  async getUserRatingStats(@Request() req: AuthenticatedRequest) {
    return this.ratingsService.getUserRatingStats(req.user.id);
  }

  @Get('top-users')
  @ApiOperation({ summary: 'Get top rated users' })
  @ApiResponse({
    status: 200,
    description: 'Top rated users retrieved successfully',
  })
  async getTopRatedUsers(@Query('limit') limit?: number) {
    return this.ratingsService.getTopRatedUsers(limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get rating by ID' })
  @ApiResponse({ status: 200, description: 'Rating retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async getRatingById(@Param('id') id: string) {
    return this.ratingsService.getRatingById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update rating' })
  @ApiResponse({ status: 200, description: 'Rating updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async updateRating(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() updateRatingDto: UpdateRatingDto,
  ) {
    return this.ratingsService.updateRating(id, req.user.id, updateRatingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete rating' })
  @ApiResponse({ status: 200, description: 'Rating deleted successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async deleteRating(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.ratingsService.deleteRating(id, req.user.id);
  }

  @Post(':id/flag')
  @ApiOperation({ summary: 'Flag a rating for moderation' })
  @ApiResponse({ status: 200, description: 'Rating flagged successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Rating not found' })
  async flagRating(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() body: { reason: string },
  ) {
    return this.ratingsService.flagRating(id, req.user.id, body.reason);
  }

  @Get('donation/:donationId')
  @ApiOperation({ summary: 'Get ratings for a specific donation' })
  @ApiResponse({
    status: 200,
    description: 'Donation ratings retrieved successfully',
  })
  async getDonationRatings(
    @Param('donationId') donationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.ratingsService.getDonationRatings(donationId, {
      page,
      limit,
    });
  }
}
