import {
  Controller,
  Post,
  Get,
  Put,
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
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Claims')
@Controller('claims')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new claim for a donation' })
  @ApiResponse({ status: 201, description: 'Claim created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Donation not found' })
  async createClaim(
    @Request() req: AuthenticatedRequest,
    @Body() createClaimDto: CreateClaimDto,
  ) {
    return this.claimsService.createClaim(req.user.id, createClaimDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user claims' })
  @ApiResponse({ status: 200, description: 'Claims retrieved successfully' })
  async getUserClaims(
    @Request() req: AuthenticatedRequest,
    @Query('role') role: 'claimant' | 'donor' = 'claimant',
  ) {
    return this.claimsService.getUserClaims(req.user.id, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get claim by ID' })
  @ApiResponse({ status: 200, description: 'Claim retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  async getClaimById(@Param('id') id: string) {
    return this.claimsService.getClaimById(id);
  }

  @Put(':id/confirm')
  @ApiOperation({ summary: 'Confirm a claim (donor action)' })
  @ApiResponse({ status: 200, description: 'Claim confirmed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  async confirmClaim(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() updateClaimDto: UpdateClaimDto,
  ) {
    return this.claimsService.confirmClaim(id, req.user.id, updateClaimDto);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a claim' })
  @ApiResponse({ status: 200, description: 'Claim cancelled successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  async cancelClaim(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() body: { reason: string },
  ) {
    return this.claimsService.cancelClaim(id, req.user.id, body.reason);
  }

  @Put(':id/complete')
  @ApiOperation({ summary: 'Complete a claim' })
  @ApiResponse({ status: 200, description: 'Claim completed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  async completeClaim(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.claimsService.completeClaim(id, req.user.id);
  }

  // NEW: Get claim timeline
  @Get(':id/timeline')
  @ApiOperation({ summary: 'Get claim timeline' })
  @ApiResponse({
    status: 200,
    description: 'Claim timeline retrieved successfully',
  })
  async getClaimTimeline(@Param('id') id: string) {
    return this.claimsService.getClaimTimeline(id);
  }

  // NEW: Get claim statistics
  @Get('stats')
  @ApiOperation({ summary: 'Get claim statistics' })
  @ApiResponse({
    status: 200,
    description: 'Claim statistics retrieved successfully',
  })
  async getClaimStats() {
    return this.claimsService.getClaimStats();
  }

  // NEW: Search claims
  @Get('search')
  @ApiOperation({ summary: 'Search claims' })
  @ApiResponse({ status: 200, description: 'Claim search results' })
  async searchClaims(@Query() searchFilters: any) {
    return this.claimsService.searchClaims(searchFilters);
  }
}
