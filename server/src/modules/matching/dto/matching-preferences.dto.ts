import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsObject,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMatchingPreferencesDto {
  @ApiProperty({
    description: 'Preferred food categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredCategories?: string[];

  @ApiProperty({
    description: 'Acceptable food categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acceptableCategories?: string[];

  @ApiProperty({
    description: 'Dietary restrictions',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @ApiProperty({
    description: 'Maximum distance in kilometers',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxDistance?: number;

  @ApiProperty({
    description: 'Urgency preferences',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  urgencyPreferences?: string[];

  @ApiProperty({
    description: 'Freshness preferences',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  freshnessPreferences?: string[];

  @ApiProperty({ description: 'Quantity preferences', required: false })
  @IsOptional()
  @IsObject()
  quantityPreferences?: {
    min: number;
    max: number;
    unit: string;
  };

  @ApiProperty({ description: 'Time preferences', required: false })
  @IsOptional()
  @IsObject()
  timePreferences?: {
    preferredHours: string[];
    maxPickupDelay: number;
  };

  @ApiProperty({ description: 'Notification settings', required: false })
  @IsOptional()
  @IsObject()
  notificationSettings?: {
    email: boolean;
    push: boolean;
    sms: boolean;
    frequency: string;
  };

  @ApiProperty({ description: 'Algorithm settings', required: false })
  @IsOptional()
  @IsObject()
  algorithmSettings?: {
    prioritizeDistance: boolean;
    prioritizeUrgency: boolean;
    prioritizeFreshness: boolean;
    prioritizeQuantity: boolean;
  };
}

export class UpdateMatchingPreferencesDto extends CreateMatchingPreferencesDto {
  // All fields are optional for updates
}

export class MatchingPreferencesDto extends CreateMatchingPreferencesDto {}
