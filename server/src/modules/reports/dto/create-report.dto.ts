import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportType } from '@prisma/client';

export class CreateReportDto {
  @ApiProperty({
    description: 'ID of the user being reported',
    required: false,
  })
  @IsOptional()
  @IsString()
  reportedUserId?: string;

  @ApiProperty({
    description: 'ID of the donation being reported',
    required: false,
  })
  @IsOptional()
  @IsString()
  donationId?: string;

  @ApiProperty({
    description: 'ID of the claim being reported',
    required: false,
  })
  @IsOptional()
  @IsString()
  claimId?: string;

  @ApiProperty({ enum: ReportType, description: 'Type of report' })
  @IsEnum(ReportType)
  type!: ReportType; 

  @ApiProperty({ description: 'Report title' })
  @IsString()
  title!: string; 

  @ApiProperty({ description: 'Detailed description of the issue' })
  @IsString()
  description!: string; 

  @ApiProperty({
    description: 'Evidence files (URLs)',
    type: [String],
    required: false,
    example: [
      'https://example.com/evidence1.jpg',
      'https://example.com/evidence2.pdf',
    ],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidence?: string[];
}
