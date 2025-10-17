import { IsNumber, IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum PointsAction {
  ADD = 'ADD',
  SUBTRACT = 'SUBTRACT',
  SET = 'SET',
}

export class UpdatePointsDto {
  @ApiProperty({
    description: 'Action to perform on points',
    enum: PointsAction,
    example: 'ADD',
  })
  @IsEnum(PointsAction)
  action!: PointsAction; 

  @ApiProperty({
    description: 'Number of points',
    example: 100,
  })
  @IsNumber()
  points!: number; 

  @ApiPropertyOptional({
    description: 'Reason for points change',
    example: 'Donation milestone achieved',
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { source: 'achievement', achievementId: 'abc123' },
  })
  @IsOptional()
  metadata?: Record<string, any>;
}
