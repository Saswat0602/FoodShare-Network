import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClaimDto {
  @ApiProperty({ description: 'ID of the donation to claim' })
  @IsString()
  donationId!: string; 

  @ApiProperty({
    description: 'Requested quantity (can be less than total donation)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  requestedQuantity?: number;

  @ApiProperty({ description: 'Preferred pickup time', required: false })
  @IsOptional()
  @IsDateString()
  preferredPickupTime?: string;

  @ApiProperty({
    description: 'Special requirements for pickup',
    required: false,
  })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
