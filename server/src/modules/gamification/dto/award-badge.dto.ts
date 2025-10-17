import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BadgeType } from '@prisma/client';

export class AwardBadgeDto {
  @ApiProperty({
    description: 'Type of badge',
    enum: BadgeType,
    example: 'FIRST_DONATION',
  })
  @IsEnum(BadgeType)
  type!: BadgeType; 

  @ApiProperty({
    description: 'Badge title',
    example: 'First Donation',
  })
  @IsString()
  title!: string; 

  @ApiProperty({
    description: 'Badge description',
    example: 'You made your first donation!',
  })
  @IsString()
  description!: string; 

  @ApiProperty({
    description: 'Badge icon',
    example: '🎉',
  })
  @IsString()
  icon!: string; 

  @ApiProperty({
    description: 'Badge color',
    example: '#FFD700',
  })
  @IsString()
  color!: string; 

  @ApiPropertyOptional({
    description: 'Additional metadata for the badge',
    example: { milestone: 1, category: 'donation' },
  })
  @IsOptional()
  metadata?: Record<string, any>;
}
