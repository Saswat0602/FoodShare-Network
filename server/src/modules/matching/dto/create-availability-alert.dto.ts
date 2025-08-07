import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AlertType {
  CATEGORY = 'category',
  DONOR = 'donor',
  LOCATION = 'location',
  TIME = 'time',
}

export enum AlertPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export class CreateAvailabilityAlertDto {
  @ApiProperty({ enum: AlertType, description: 'Type of alert' })
  @IsEnum(AlertType)
  type: AlertType;

  @ApiProperty({ description: 'Alert title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Alert description' })
  @IsString()
  description: string;

  @ApiProperty({ enum: AlertPriority, description: 'Alert priority' })
  @IsEnum(AlertPriority)
  priority: AlertPriority;

  @ApiProperty({ description: 'Food category for category alerts', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: 'Donor ID for donor alerts', required: false })
  @IsOptional()
  @IsString()
  donorId?: string;

  @ApiProperty({ description: 'Location for location alerts', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: 'Time for time alerts', required: false })
  @IsOptional()
  @IsString()
  time?: string;

  @ApiProperty({ description: 'Whether the alert is active', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
} 