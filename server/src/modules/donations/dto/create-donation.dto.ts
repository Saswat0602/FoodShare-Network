import { IsString, IsNumber, IsEnum, IsOptional, IsBoolean, IsArray, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FoodCategory, DonationUrgency } from '@prisma/client';

export class CreateDonationDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: FoodCategory })
  @IsEnum(FoodCategory)
  category: FoodCategory;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;

  @ApiProperty()
  @IsString()
  unit: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  estimatedServings?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  bestBefore?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  harvestDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  freshness?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryInfo?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  ingredients?: string;

  @ApiProperty()
  @IsString()
  addressId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pickupInstructions?: string;

  @ApiProperty()
  @IsDateString()
  availableFrom: string;

  @ApiProperty()
  @IsDateString()
  availableUntil: string;

  @ApiProperty({ enum: DonationUrgency, default: 'MEDIUM' })
  @IsEnum(DonationUrgency)
  urgency: DonationUrgency;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  requiresTransport?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  requiresRefrigeration?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  specialRequirements?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
} 