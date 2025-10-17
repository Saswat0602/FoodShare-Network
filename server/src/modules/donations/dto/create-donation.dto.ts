import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FoodCategory, DonationUrgency } from '@prisma/client';

export class CreateDonationDto {
  @ApiProperty()
  @IsString()
  title!: string; 

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: FoodCategory })
  @IsEnum(FoodCategory)
  category!: FoodCategory; 

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty()
  @IsNumber()
  quantity!: number; 

  @ApiProperty()
  @IsString()
  unit!: string; 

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

  @ApiProperty({ required: false, description: 'Nutritional information' })
  @IsOptional()
  nutritionalInfo?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  addressId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  pickupInstructions?: string;

  @ApiProperty()
  @IsDateString()
  availableFrom!: string; 

  @ApiProperty()
  @IsDateString()
  availableUntil!: string; 

  @ApiProperty({ enum: DonationUrgency, default: 'MEDIUM' })
  @IsEnum(DonationUrgency)
  urgency!: DonationUrgency; 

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

  // Pricing & Payment
  @ApiProperty({ default: true, description: 'Whether the donation is free' })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;

  @ApiProperty({ required: false, description: 'Price in local currency' })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiProperty({
    required: false,
    default: 'USD',
    description: 'Currency code',
  })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({
    required: false,
    description: 'Payment method (cash, card, online, etc.)',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiProperty({
    default: false,
    description: 'Whether the price is negotiable',
  })
  @IsOptional()
  @IsBoolean()
  negotiable?: boolean;

  // Target Recipients
  @ApiProperty({
    required: false,
    type: [String],
    description:
      'Target recipients (individuals, ngos, charities, social_workers)',
    example: ['individuals', 'ngos', 'charities'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetRecipients?: string[];

  @ApiProperty({
    required: false,
    type: [String],
    description: 'Priority recipients for urgent donations',
    example: ['social_workers', 'charities'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  priorityRecipients?: string[];
}
