import { IsOptional, IsEnum, IsNumber, IsString, IsIn, IsBoolean, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { FoodCategory, DonationUrgency, DonationStatus } from '@prisma/client';

export class DonationFiltersDto {
  // Cursor-based pagination
  @ApiProperty({ required: false, description: 'Cursor for pagination (donation ID)' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiProperty({ required: false, default: 10, description: 'Number of items per page (max 50)' })
  @IsOptional()
  @Transform(({ value }) => Math.min(parseInt(value) || 10, 50))
  @IsNumber()
  limit?: number = 10;

  // Legacy pagination (for backward compatibility)
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  page?: number;

  @ApiProperty({ required: false, enum: FoodCategory, isArray: true })
  @IsOptional()
  @IsEnum(FoodCategory, { each: true })
  category?: FoodCategory | FoodCategory[];

  @ApiProperty({ required: false, enum: DonationUrgency, isArray: true })
  @IsOptional()
  @IsEnum(DonationUrgency, { each: true })
  urgency?: DonationUrgency | DonationUrgency[];

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  longitude?: number;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  radius?: number;

  @ApiProperty({ required: false, enum: DonationStatus })
  @IsOptional()
  @IsEnum(DonationStatus)
  status?: DonationStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, default: 'publishedAt' })
  @IsOptional()
  @IsIn(['createdAt', 'publishedAt', 'expiryDate', 'urgency', 'distance'])
  sortBy?: string;

  @ApiProperty({ required: false, default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  // New filtering options
  @ApiProperty({ required: false, description: 'Filter by free vs paid donations' })
  @IsOptional()
  @IsIn(['free', 'paid', 'both'])
  pricingType?: 'free' | 'paid' | 'both';

  @ApiProperty({ required: false, description: 'Maximum price filter' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  maxPrice?: number;

  @ApiProperty({ required: false, description: 'Minimum price filter' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  minPrice?: number;

  @ApiProperty({ 
    required: false, 
    description: 'Filter by target recipients',
    example: ['individuals', 'ngos', 'charities', 'social_workers']
  })
  @IsOptional()
  @IsString({ each: true })
  targetRecipients?: string[];

  @ApiProperty({ required: false, description: 'Filter by user type' })
  @IsOptional()
  @IsString()
  donorType?: string;

  // Additional enterprise filters
  @ApiProperty({ required: false, description: 'Filter by free donations only' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  isFree?: boolean;

  // Expiry filters
  @ApiProperty({ required: false, description: 'Filter by expiry status' })
  @IsOptional()
  @IsIn(['expired', 'not_expired', 'expiring_soon'])
  expiryStatus?: 'expired' | 'not_expired' | 'expiring_soon';

  @ApiProperty({ required: false, description: 'Hours until expiry for expiring_soon filter' })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  expiryHours?: number = 24;

  // Dietary filters
  @ApiProperty({ required: false, description: 'Filter by dietary info' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  @Transform(({ value }) => Array.isArray(value) ? value : value.split(','))
  dietaryInfo?: string[];

  // Allergen filters
  @ApiProperty({ required: false, description: 'Filter by allergens (exclude donations with these allergens)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  @Transform(({ value }) => Array.isArray(value) ? value : value.split(','))
  excludeAllergens?: string[];

  // Enhanced sort options
  @ApiProperty({ required: false, description: 'Sort field', enum: ['createdAt', 'publishedAt', 'expiryDate', 'urgency', 'distance'] })
  @IsOptional()
  @IsIn(['createdAt', 'publishedAt', 'expiryDate', 'urgency', 'distance'])
  sortBy?: 'createdAt' | 'publishedAt' | 'expiryDate' | 'urgency' | 'distance';

  @ApiProperty({ required: false, description: 'Sort order', enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
} 