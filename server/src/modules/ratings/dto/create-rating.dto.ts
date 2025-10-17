import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsObject,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RatingType } from '@prisma/client';

export class CreateRatingDto {
  @ApiProperty({ description: 'ID of the user being rated' })
  @IsString()
  toUserId!: string; 

  @ApiProperty({
    description: 'ID of the donation (optional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  donationId?: string;

  @ApiProperty({ description: 'ID of the claim (optional)', required: false })
  @IsOptional()
  @IsString()
  claimId?: string;

  @ApiProperty({ enum: RatingType, description: 'Type of rating' })
  @IsEnum(RatingType)
  type!: RatingType; 

  @ApiProperty({ description: 'Rating score (1-5)', minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  score!: number; 

  @ApiProperty({ description: 'Review text', required: false })
  @IsOptional()
  @IsString()
  review?: string;

  @ApiProperty({
    description: 'Detailed rating criteria (optional)',
    required: false,
    example: { punctuality: 5, quality: 4, communication: 5 },
  })
  @IsOptional()
  @IsObject()
  criteria?: Record<string, number>;
}
