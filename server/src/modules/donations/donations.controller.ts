import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  UseGuards,
  Request,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../../shared/types/request.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import { DonationsService } from './donations.service';
import { CreateDonationDto } from './dto/create-donation.dto';
import { UpdateDonationDto } from './dto/update-donation.dto';
import { DonationFiltersDto } from './dto/donation-filters.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Donations')
@Controller('donations')
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new donation' })
  @ApiResponse({ status: 201, description: 'Donation created successfully' })
  async create(
    @Request() req: AuthenticatedRequest,
    @Body() createDonationDto: CreateDonationDto,
  ) {
    return this.donationsService.createDonation(req.user.id, createDonationDto);
  }

  @Get()
  @ApiOperation({
    summary:
      'Get donations with comprehensive filtering and cursor-based pagination',
    description: `
      Get donations with advanced filtering options:
      - Cursor-based pagination for fast data fetching
      - Location-based filtering with radius
      - Category, urgency, and status filtering
      - Price range filtering (free/paid)
      - Expiry status filtering (expired/not_expired/expiring_soon)
      - Target recipients filtering
      - Dietary and allergen filtering
      - Text search in title and description
      - Multiple sorting options
      - Exclude claimed donations (requires authentication)
      
      Example: /api/v1/donations?limit=10&category=FRUITS_VEGETABLES&isFree=true&expiryStatus=not_expired&excludeClaimed=true&sortBy=publishedAt&sortOrder=desc
    `,
  })
  @ApiResponse({ status: 200, description: 'Donations retrieved successfully' })
  async findAll(
    @Query() filters: DonationFiltersDto,
    @Request() req?: AuthenticatedRequest,
  ) {
    const userId = req?.user?.id;

    // If coordinates are provided, use nearby search, otherwise get all donations
    if (filters.latitude && filters.longitude) {
      return this.donationsService.findNearbyDonations(
        filters.latitude,
        filters.longitude,
        filters.radius || 10,
        filters,
        userId,
      );
    } else {
      // Get all donations without distance filtering
      return this.donationsService.getAllDonations(filters, userId);
    }
  }

  @Get('nearby')
  @ApiOperation({
    summary: 'Find nearby donations with advanced filtering',
    description:
      'Find donations within a specified radius with comprehensive filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Nearby donations retrieved successfully',
  })
  async findNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius: number = 10,
    @Query() filters: DonationFiltersDto,
  ) {
    return this.donationsService.findNearbyDonations(
      latitude,
      longitude,
      radius,
      filters,
    );
  }

  @Get('smart-matches')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get smart matches for user based on preferences and user type',
  })
  @ApiResponse({
    status: 200,
    description: 'Smart matches retrieved successfully',
  })
  async getSmartMatches(
    @Request() req: AuthenticatedRequest,
    @Query() preferences: any,
  ) {
    return this.donationsService.getSmartMatches(
      req.user.id,
      req.user.userType || '',
      preferences,
    );
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get donation trends' })
  @ApiResponse({
    status: 200,
    description: 'Donation trends retrieved successfully',
  })
  async getTrends(@Query('timeframe') timeframe: string = '7d') {
    return this.donationsService.getTrends(timeframe);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get donation statistics' })
  @ApiResponse({
    status: 200,
    description: 'Donation statistics retrieved successfully',
  })
  async getStats() {
    return this.donationsService.getStats();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search donations' })
  @ApiResponse({ status: 200, description: 'Donation search results' })
  async searchDonations(@Query() searchFilters: any) {
    return this.donationsService.searchDonations(searchFilters);
  }

  @Get('my-donations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get user's donations" })
  @ApiResponse({
    status: 200,
    description: 'User donations retrieved successfully',
  })
  async getMyDonations(
    @Request() req: AuthenticatedRequest,
    @Query() filters: any,
  ) {
    return this.donationsService.getUserDonations(req.user.id, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get donation by ID' })
  @ApiResponse({ status: 200, description: 'Donation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Donation not found' })
  async findOne(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
    // Pass user ID if available (from JWT token), otherwise undefined
    const userId = req.user?.id;
    return this.donationsService.getDonationById(id, userId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update donation' })
  @ApiResponse({ status: 200, description: 'Donation updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your donation' })
  async update(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() updateDonationDto: UpdateDonationDto,
  ) {
    return this.donationsService.updateDonation(
      id,
      req.user.id,
      updateDonationDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete donation' })
  @ApiResponse({ status: 200, description: 'Donation deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your donation' })
  async remove(@Param('id') id: string, @Request() req: AuthenticatedRequest) {
    return this.donationsService.deleteDonation(id, req.user.id);
  }

  // NEW: Upload images endpoint
  @Post(':id/upload-images')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images', 10))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload images for a donation' })
  @ApiResponse({ status: 200, description: 'Images uploaded successfully' })
  async uploadImages(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @UploadedFiles() files: any[],
  ) {
    return this.donationsService.uploadImages(id, req.user.id, files);
  }
}
