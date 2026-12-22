import {
  Controller,
  Get,
  Post,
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
import { Throttle } from '@nestjs/throttler';
import { SearchService } from './search.service';
import { SearchFiltersDto } from './dto/search-filters.dto';
import { GlobalSearchDto } from './dto/global-search.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from '@prisma/client';

@ApiTags('Search')
@Controller('search')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('donations')
  @Throttle({ search: { limit: 200, ttl: 1000 } }) // 200 donation searches per second
  @ApiOperation({ summary: 'Search donations' })
  @ApiResponse({ status: 200, description: 'Donations search results' })
  async searchDonations(@Query() searchFilters: SearchFiltersDto) {
    return this.searchService.searchDonations(searchFilters);
  }

  @Get('users')
  @Throttle({ search: { limit: 200, ttl: 1000 } }) // 200 user searches per second
  @ApiOperation({ summary: 'Search users' })
  @ApiResponse({ status: 200, description: 'Users search results' })
  async searchUsers(
    @Query('query') query?: string,
    @Query('role') role?: UserRole,
    @Query('userType') userType?: string,
    @Query('latitude') latitude?: number,
    @Query('longitude') longitude?: number,
    @Query('radius') radius?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isVerified') _isVerified?: boolean,
    @Query('minRating') _minRating?: number,
  ) {
    return this.searchService.searchUsers({
      query,
      role,
      userType,
      latitude,
      longitude,
      radius,
      page,
      limit,
    });
  }

  @Get('claims')
  @Throttle({ search: { limit: 200, ttl: 1000 } }) // 200 claim searches per second
  @ApiOperation({ summary: 'Search claims' })
  @ApiResponse({ status: 200, description: 'Claims search results' })
  async searchClaims(
    @Query('status') status?: string,
    @Query('claimantId') claimantId?: string,
    @Query('donorId') donorId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.searchService.searchClaims({
      status,
      claimantId,
      donorId,
      page,
      limit,
    });
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions' })
  @ApiResponse({ status: 200, description: 'Search suggestions' })
  async getSearchSuggestions(
    @Query('query') query: string,
    @Query('type') type: 'donations' | 'users' = 'donations',
  ) {
    return this.searchService.getSearchSuggestions(query, type);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular searches' })
  @ApiResponse({ status: 200, description: 'Popular searches' })
  async getPopularSearches() {
    return this.searchService.getPopularSearches();
  }

  @Post('save')
  @ApiOperation({ summary: 'Save search query' })
  @ApiResponse({ status: 201, description: 'Search saved successfully' })
  async saveSearch(
    @Request() req: AuthenticatedRequest,
    @Body() searchQuery: any,
  ) {
    return this.searchService.saveSearch(req.user.id, searchQuery);
  }

  @Get('saved')
  @ApiOperation({ summary: 'Get saved searches' })
  @ApiResponse({ status: 200, description: 'Saved searches retrieved' })
  async getSavedSearches(@Request() req: AuthenticatedRequest) {
    return this.searchService.getSavedSearches(req.user.id);
  }

  @Delete('saved/:id')
  @ApiOperation({ summary: 'Delete saved search' })
  @ApiResponse({ status: 200, description: 'Saved search deleted' })
  async deleteSavedSearch(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.searchService.deleteSavedSearch(id, req.user.id);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get search analytics (admin only)' })
  @ApiResponse({ status: 200, description: 'Search analytics' })
  async getSearchAnalytics(@Query('days') days?: number) {
    return this.searchService.getSearchAnalytics(days);
  }

  @Get('global')
  @Throttle({ search: { limit: 100, ttl: 1000 } }) // 100 global searches per second
  @ApiOperation({ summary: 'Global search across all entities' })
  @ApiResponse({ status: 200, description: 'Global search results' })
  async globalSearch(@Query() searchDto: GlobalSearchDto) {
    return this.searchService.globalSearch(searchDto);
  }
}
