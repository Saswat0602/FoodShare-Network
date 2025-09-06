import { PartialType } from '@nestjs/swagger';
import { CreateAvailabilityAlertDto } from './create-availability-alert.dto';

export class UpdateAvailabilityAlertDto extends PartialType(
  CreateAvailabilityAlertDto,
) {}
