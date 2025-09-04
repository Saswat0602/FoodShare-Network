import { IsOptional, IsEnum, IsNumber, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { FoodCategory, DonationUrgency, DonationStatus } from '@prisma/client';

export class DonationFiltersDto {
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  page?: number;

  @ApiProperty({ required: false, default: 20 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  limit?: number;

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

  @ApiProperty({ required: false, default: 'createdAt' })
  @IsOptional()
  @IsIn(['createdAt', 'expiryDate', 'distance'])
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
} 