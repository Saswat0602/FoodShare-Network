import {
  Controller,
  Get,
  Post,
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
import { PickupsService } from './pickups.service';
import { PickupAssignmentsService } from './pickup-assignments.service';
import { PickupLogsService } from './pickup-logs.service';
import { CreatePickupLogDto } from './dto/create-pickup-log.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Pickups')
@Controller('pickups')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PickupsController {
  constructor(
    private readonly pickupsService: PickupsService,
    private readonly pickupAssignmentsService: PickupAssignmentsService,
    private readonly pickupLogsService: PickupLogsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get pickup assignments' })
  @ApiResponse({
    status: 200,
    description: 'Pickup assignments retrieved successfully',
  })
  async getPickupAssignments(
    @Query('status') status?: string,
    @Query('volunteerId') volunteerId?: string,
    @Query('date') date?: string,
  ) {
    return this.pickupsService.getPickupAssignments({
      status: status as any,
      volunteerId,
      date,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pickup assignment by ID' })
  @ApiResponse({
    status: 200,
    description: 'Pickup assignment retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Pickup assignment not found' })
  async getPickupAssignmentById(@Param('id') id: string) {
    return this.pickupsService.getPickupAssignmentById(id);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: 'Accept pickup assignment' })
  @ApiResponse({
    status: 200,
    description: 'Pickup assignment accepted successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pickup assignment not found' })
  async acceptPickup(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.pickupsService.acceptPickup(id, req.user.id);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start pickup journey' })
  @ApiResponse({ status: 200, description: 'Pickup started successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pickup assignment not found' })
  async startPickup(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() body: { latitude: number; longitude: number },
  ) {
    return this.pickupsService.startPickup(id, req.user.id, body);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete pickup' })
  @ApiResponse({ status: 200, description: 'Pickup completed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pickup assignment not found' })
  async completePickup(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.pickupsService.completePickup(id, req.user.id);
  }

  @Post(':id/verify')
  @ApiOperation({ summary: 'Verify pickup completion' })
  @ApiResponse({
    status: 201,
    description: 'Pickup verification logged successfully',
  })
  async verifyPickup(
    @Param('id') id: string,
    @Request() req: AuthenticatedRequest,
    @Body() createPickupLogDto: CreatePickupLogDto,
  ) {
    return this.pickupLogsService.createPickupLog({
      ...createPickupLogDto,
      pickupAssignmentId: id,
      verifiedBy: req.user.id,
    });
  }

  @Get(':id/logs')
  @ApiOperation({ summary: 'Get pickup logs' })
  @ApiResponse({
    status: 200,
    description: 'Pickup logs retrieved successfully',
  })
  async getPickupLogs(@Param('id') id: string) {
    return this.pickupLogsService.getPickupLogs(undefined, id);
  }

  @Get(':id/locations')
  @ApiOperation({ summary: 'Get pickup locations' })
  @ApiResponse({
    status: 200,
    description: 'Pickup locations retrieved successfully',
  })
  async getPickupLocations(@Param('id') id: string) {
    return this.pickupAssignmentsService.getPickupLocations(id);
  }
}
