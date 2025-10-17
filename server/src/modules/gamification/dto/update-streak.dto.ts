import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStreakDto {
  @ApiProperty({
    description: 'Type of streak',
    example: 'donation',
  })
  @IsString()
  type!: string; 

  @ApiPropertyOptional({
    description: 'Current streak count',
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  currentStreak?: number;

  @ApiPropertyOptional({
    description: 'Longest streak achieved',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  longestStreak?: number;

  @ApiPropertyOptional({
    description: 'Last activity date',
    example: '2024-01-15T10:30:00Z',
  })
  @IsOptional()
  @IsDateString()
  lastActivityDate?: string;
}
