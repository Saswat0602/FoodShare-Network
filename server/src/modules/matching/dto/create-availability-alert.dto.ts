import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
} from 'class-validator';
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
  type!: AlertType; 

  @ApiProperty({ description: 'Alert title' })
  @IsString()
  title!: string; 

  @ApiProperty({ description: 'Alert description' })
  @IsString()
  description!: string; 

  @ApiProperty({ enum: AlertPriority, description: 'Alert priority' })
  @IsEnum(AlertPriority)
  priority!: AlertPriority; 

  @ApiProperty({
    description: 'Food category for category alerts',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: 'Food subcategory', required: false })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty({ description: 'Location coordinates', required: false })
  @IsOptional()
  location?: { latitude: number; longitude: number };

  @ApiProperty({ description: 'Search radius in kilometers', required: false })
  @IsOptional()
  @IsNumber()
  radius?: number;

  @ApiProperty({ description: 'Urgency level', required: false })
  @IsOptional()
  @IsString()
  urgency?: string;

  @ApiProperty({ description: 'Quantity needed', required: false })
  @IsOptional()
  @IsNumber()
  quantity?: number;

  @ApiProperty({ description: 'Unit of measurement', required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ description: 'Dietary restrictions', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @ApiProperty({ description: 'Special requirements', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialRequirements?: string[];

  @ApiProperty({ description: 'Notification preferences', required: false })
  @IsOptional()
  notificationPreferences?: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };

  @ApiProperty({ description: 'Donor ID for donor alerts', required: false })
  @IsOptional()
  @IsString()
  donorId?: string;

  @ApiProperty({ description: 'Time for time alerts', required: false })
  @IsOptional()
  @IsString()
  time?: string;

  @ApiProperty({ description: 'Whether the alert is active', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}
