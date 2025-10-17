import { IsString, IsNumber, IsOptional, IsArray, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePickupLogDto {
  @ApiProperty({ description: 'Claim ID', required: false })
  @IsOptional()
  @IsString()
  claimId?: string;

  @ApiProperty({ description: 'Pickup assignment ID', required: false })
  @IsOptional()
  @IsString()
  pickupAssignmentId?: string;

  @ApiProperty({ description: 'User ID of verifier' })
  @IsString()
  verifiedBy!: string; 

  @ApiProperty({
    description: 'Verification photos URLs',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  verificationPhotos?: string[];

  @ApiProperty({ description: 'Actual quantity picked up', required: false })
  @IsOptional()
  @IsNumber()
  actualQuantity?: number;

  @ApiProperty({ description: 'Quality rating (1-5)', required: false })
  @IsOptional()
  @IsNumber()
  qualityRating?: number;

  @ApiProperty({ description: 'Condition of the food', required: false })
  @IsOptional()
  @IsString()
  @IsIn(['excellent', 'good', 'fair', 'poor'])
  condition?: string;

  @ApiProperty({
    description: 'Latitude of verification location',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude of verification location',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Issues encountered', required: false })
  @IsOptional()
  @IsString()
  issues?: string;

  @ApiProperty({ description: 'Donor signature (base64)', required: false })
  @IsOptional()
  @IsString()
  donorSignature?: string;

  @ApiProperty({ description: 'Recipient signature (base64)', required: false })
  @IsOptional()
  @IsString()
  recipientSignature?: string;
}
