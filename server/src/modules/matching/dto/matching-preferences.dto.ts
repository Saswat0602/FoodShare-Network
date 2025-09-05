import {
  IsArray,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MatchingPreferencesDto {
  @ApiProperty({
    description: 'Dietary restrictions',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryRestrictions?: string[];

  @ApiProperty({ description: 'Allergens', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @ApiProperty({ description: 'Dietary info', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryInfo?: string[];

  @ApiProperty({
    description: 'Preferred categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredCategories?: string[];

  @ApiProperty({
    description: 'Acceptable categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acceptableCategories?: string[];

  @ApiProperty({
    description: 'Excluded categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedCategories?: string[];

  @ApiProperty({
    description: 'Maximum distance in kilometers',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxDistance?: number;

  @ApiProperty({
    description: 'Preferred locations',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredLocations?: string[];

  @ApiProperty({
    description: 'Preferred pickup times',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredPickupTimes?: string[];

  @ApiProperty({
    description: 'Maximum pickup delay in hours',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxPickupDelay?: number;

  @ApiProperty({ description: 'Minimum quantity', required: false })
  @IsOptional()
  @IsNumber()
  minQuantity?: number;

  @ApiProperty({ description: 'Maximum quantity', required: false })
  @IsOptional()
  @IsNumber()
  maxQuantity?: number;

  @ApiProperty({ description: 'Preferred quantity', required: false })
  @IsOptional()
  @IsNumber()
  preferredQuantity?: number;

  @ApiProperty({ description: 'Minimum expiration hours', required: false })
  @IsOptional()
  @IsNumber()
  minExpirationHours?: number;

  @ApiProperty({ description: 'Require refrigeration', required: false })
  @IsOptional()
  @IsBoolean()
  requireRefrigeration?: boolean;

  @ApiProperty({ description: 'Require transport', required: false })
  @IsOptional()
  @IsBoolean()
  requireTransport?: boolean;

  @ApiProperty({
    description: 'Preferred donors',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredDonors?: string[];

  @ApiProperty({
    description: 'Excluded donors',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedDonors?: string[];

  @ApiProperty({ description: 'Minimum donor rating', required: false })
  @IsOptional()
  @IsNumber()
  minDonorRating?: number;

  @ApiProperty({
    description: 'Preferred urgency levels',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredUrgency?: string[];

  @ApiProperty({ description: 'Maximum urgency', required: false })
  @IsOptional()
  @IsString()
  maxUrgency?: string;

  // New properties for matching preferences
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
  quantityPreferences?: {
    min: number;
    max: number;
    unit: string;
  };

  @ApiProperty({ description: 'Time preferences', required: false })
  @IsOptional()
  timePreferences?: {
    preferredHours: string[];
    maxPickupDelay: number;
  };

  @ApiProperty({ description: 'Notification settings', required: false })
  @IsOptional()
  notificationSettings?: {
    email: boolean;
    push: boolean;
    sms: boolean;
    frequency: string;
  };

  @ApiProperty({ description: 'Algorithm settings', required: false })
  @IsOptional()
  algorithmSettings?: {
    prioritizeDistance: boolean;
    prioritizeUrgency: boolean;
    prioritizeFreshness: boolean;
    considerDonorRating: boolean;
    considerUserRating: boolean;
  };
}
