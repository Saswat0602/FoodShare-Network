import {
  IsArray,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsString,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export enum SortBy {
  RELEVANCE = 'relevance',
  DISTANCE = 'distance',
  TIME = 'time',
  QUANTITY = 'quantity',
  RATING = 'rating',
  URGENCY = 'urgency',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class MatchingFiltersDto {
  @ApiProperty({
    description: 'Food categories',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  categories?: string[];

  @ApiProperty({
    description: 'Search query string',
    required: false,
  })
  @IsOptional()
  @IsString()
  searchQuery?: string;

  @ApiProperty({
    description: 'Maximum distance in kilometers',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value ? Number(value) : undefined))
  maxDistance?: number;

  @ApiProperty({
    description: 'Dietary restrictions',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  dietary?: string[];

  @ApiProperty({
    description: 'Urgency levels',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  urgency?: string[];

  @ApiProperty({
    description: 'Status filters',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  status?: string[];

  @ApiProperty({
    description: 'Latitude for location-based search',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value ? Number(value) : undefined))
  latitude?: number;

  @ApiProperty({
    description: 'Longitude for location-based search',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value ? Number(value) : undefined))
  longitude?: number;

  @ApiProperty({ description: 'Search radius in kilometers', required: false })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => (value ? Number(value) : undefined))
  radius?: number;

  @ApiProperty({ description: 'Available from date/time', required: false })
  @IsOptional()
  @IsString()
  availableFrom?: string;

  @ApiProperty({ description: 'Available until date/time', required: false })
  @IsOptional()
  @IsString()
  availableUntil?: string;

  @ApiProperty({ description: 'Minimum quantity', required: false })
  @IsOptional()
  @IsNumber()
  minQuantity?: number;

  @ApiProperty({ description: 'Maximum quantity', required: false })
  @IsOptional()
  @IsNumber()
  maxQuantity?: number;

  @ApiProperty({ description: 'Requires refrigeration', required: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  requiresRefrigeration?: boolean;

  @ApiProperty({ description: 'Requires transport', required: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  requiresTransport?: boolean;

  @ApiProperty({ description: 'Minimum expiration hours', required: false })
  @IsOptional()
  @IsNumber()
  minExpirationHours?: number;

  @ApiProperty({ description: 'Minimum donor rating', required: false })
  @IsOptional()
  @IsNumber()
  minDonorRating?: number;

  @ApiProperty({ description: 'Verified donors only', required: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  verifiedDonorsOnly?: boolean;

  @ApiProperty({ enum: SortBy, description: 'Sort by field', required: false })
  @IsOptional()
  @IsEnum(SortBy)
  sortBy?: SortBy;

  @ApiProperty({ enum: SortOrder, description: 'Sort order', required: false })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;

  @ApiProperty({ description: 'Page number', required: false })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiProperty({ description: 'Items per page', required: false })
  @IsOptional()
  @IsNumber()
  limit?: number;
}
