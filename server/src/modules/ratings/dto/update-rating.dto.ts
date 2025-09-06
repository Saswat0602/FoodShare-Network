import {
  IsNumber,
  IsOptional,
  IsString,
  IsObject,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRatingDto {
  @ApiProperty({
    description: 'Rating score (1-5)',
    minimum: 1,
    maximum: 5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  score?: number;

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
