import { IsNumber, IsOptional, IsDateString, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateClaimDto {
  @ApiProperty({ description: 'Confirmed quantity', required: false })
  @IsOptional()
  @IsNumber()
  confirmedQuantity?: number;

  @ApiProperty({ description: 'Scheduled pickup time', required: false })
  @IsOptional()
  @IsDateString()
  scheduledPickupTime?: string;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
} 