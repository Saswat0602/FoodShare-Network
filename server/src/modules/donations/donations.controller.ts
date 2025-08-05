import { Controller, Get, Post, Body, Param, Delete, Put, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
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
  async create(@Request() req, @Body() createDonationDto: CreateDonationDto) {
    return this.donationsService.createDonation(req.user.id, createDonationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all donations with filters' })
  @ApiResponse({ status: 200, description: 'Donations retrieved successfully' })
  async findAll(@Query() filters: DonationFiltersDto) {
    // This method should be implemented in the service
    // For now, redirect to nearby donations with default coordinates
    return this.donationsService.findNearbyDonations(0, 0, 100, filters);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find nearby donations' })
  @ApiResponse({ status: 200, description: 'Nearby donations retrieved successfully' })
  async findNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius: number = 10,
    @Query() filters: DonationFiltersDto,
  ) {
    return this.donationsService.findNearbyDonations(latitude, longitude, radius, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get donation by ID' })
  @ApiResponse({ status: 200, description: 'Donation retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Donation not found' })
  async findOne(@Param('id') id: string) {
    return this.donationsService.getDonationById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update donation' })
  @ApiResponse({ status: 200, description: 'Donation updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your donation' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDonationDto: UpdateDonationDto,
  ) {
    return this.donationsService.updateDonation(id, req.user.id, updateDonationDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete donation' })
  @ApiResponse({ status: 200, description: 'Donation deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your donation' })
  async remove(@Param('id') id: string, @Request() req) {
    return this.donationsService.deleteDonation(id, req.user.id);
  }

  @Get('smart-matches')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get smart matches for user based on preferences and user type' })
  @ApiResponse({ status: 200, description: 'Smart matches retrieved successfully' })
  async getSmartMatches(
    @Request() req,
    @Query() preferences: any,
  ) {
    return this.donationsService.getSmartMatches(req.user.id, req.user.userType, preferences);
  }
} 