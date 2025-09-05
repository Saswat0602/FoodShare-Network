import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FoodCategory, DonationUrgency } from '@prisma/client';

export class SearchFiltersDto {
  @ApiProperty({ description: 'Search query', required: false })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiProperty({
    enum: FoodCategory,
    isArray: true,
    description: 'Food categories',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(FoodCategory, { each: true })
  category?: FoodCategory[];

  @ApiProperty({
    enum: DonationUrgency,
    isArray: true,
    description: 'Urgency levels',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(DonationUrgency, { each: true })
  urgency?: DonationUrgency[];

  @ApiProperty({
    description: 'Latitude for location-based search',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude for location-based search',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({
    description: 'Search radius in kilometers',
    required: false,
    default: 10,
  })
  @IsOptional()
  @IsNumber()
  radius?: number;

  @ApiProperty({ description: 'Page number', required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiProperty({ description: 'Items per page', required: false, default: 20 })
  @IsOptional()
  @IsNumber()
  limit?: number;

  @ApiProperty({
    description: 'Sort by field',
    required: false,
    default: 'distance',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiProperty({ description: 'Sort order', required: false, default: 'asc' })
  @IsOptional()
  @IsString()
  sortOrder?: string;

  @ApiProperty({ description: 'Minimum quantity', required: false })
  @IsOptional()
  @IsNumber()
  minQuantity?: number;

  @ApiProperty({ description: 'Maximum quantity', required: false })
  @IsOptional()
  @IsNumber()
  maxQuantity?: number;

  @ApiProperty({ description: 'Requires transport', required: false })
  @IsOptional()
  @IsBoolean()
  requiresTransport?: boolean;

  @ApiProperty({ description: 'Requires refrigeration', required: false })
  @IsOptional()
  @IsBoolean()
  requiresRefrigeration?: boolean;

  @ApiProperty({
    description: 'Dietary information',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryInfo?: string[];

  @ApiProperty({
    description: 'Allergens to exclude',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @ApiProperty({ description: 'Available from date', required: false })
  @IsOptional()
  @IsDateString()
  availableFrom?: string;

  @ApiProperty({ description: 'Available until date', required: false })
  @IsOptional()
  @IsDateString()
  availableUntil?: string;

  @ApiProperty({
    description: 'Filter by verification status',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;
}
