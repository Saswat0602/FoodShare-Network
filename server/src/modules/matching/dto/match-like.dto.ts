import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MatchLikeDto {
  @ApiProperty({
    description: 'Donation ID to like',
    example: 'clx1234567890abcdef',
  })
  @IsString()
  donationId!: string; 

  @ApiPropertyOptional({
    description: 'Additional notes about the like',
    example: 'This looks perfect for my needs',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
