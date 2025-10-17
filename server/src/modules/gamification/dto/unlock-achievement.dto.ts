import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AchievementType } from '@prisma/client';

export class UnlockAchievementDto {
  @ApiProperty({
    description: 'Type of achievement',
    enum: AchievementType,
    example: 'DONATION_MILESTONE',
  })
  @IsEnum(AchievementType)
  type!: AchievementType; 

  @ApiProperty({
    description: 'Achievement title',
    example: 'First Donation',
  })
  @IsString()
  title!: string; 

  @ApiProperty({
    description: 'Achievement description',
    example: 'You made your first donation!',
  })
  @IsString()
  description!: string; 

  @ApiPropertyOptional({
    description: 'Achievement icon',
    example: '🎉',
  })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({
    description: 'Points awarded for this achievement',
    example: 100,
  })
  @IsOptional()
  @IsNumber()
  points?: number;

  @ApiPropertyOptional({
    description: 'Additional metadata for the achievement',
    example: { milestone: 1, category: 'donation' },
  })
  @IsOptional()
  metadata?: Record<string, any>;
}
