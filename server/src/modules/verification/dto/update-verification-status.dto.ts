import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerificationStatus } from '@prisma/client';

export class UpdateVerificationStatusDto {
  @ApiProperty({
    enum: VerificationStatus,
    description: 'New verification status',
  })
  @IsEnum(VerificationStatus)
  status!: VerificationStatus; 

  @ApiProperty({ description: 'Review notes or comments', required: false })
  @IsOptional()
  @IsString()
  reviewNotes?: string;
}
