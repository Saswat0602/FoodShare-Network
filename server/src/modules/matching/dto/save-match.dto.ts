import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum MatchPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
}

export class SaveMatchDto {
  @ApiProperty({
    description: 'Donation ID to save',
    example: 'clx1234567890abcdef',
  })
  @IsString()
  donationId!: string; 

  @ApiPropertyOptional({
    description: 'Notes about the saved match',
    example: 'Perfect for weekend pickup',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Priority level for the saved match',
    enum: MatchPriority,
    example: 'normal',
  })
  @IsOptional()
  @IsEnum(MatchPriority)
  priority?: MatchPriority;
}
