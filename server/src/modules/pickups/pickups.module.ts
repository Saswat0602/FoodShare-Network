import { Module } from '@nestjs/common';
import { PickupsController } from './pickups.controller';
import { PickupsService } from './pickups.service';
import { PickupAssignmentsService } from './pickup-assignments.service';
import { PickupLogsService } from './pickup-logs.service';
import { DatabaseModule } from '../../shared/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [PickupsController],
  providers: [PickupsService, PickupAssignmentsService, PickupLogsService],
  exports: [PickupsService, PickupAssignmentsService, PickupLogsService],
})
export class PickupsModule {} 