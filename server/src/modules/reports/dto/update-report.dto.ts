import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportStatus } from '@prisma/client';

export class UpdateReportDto {
  @ApiProperty({ enum: ReportStatus, description: 'New status for the report' })
  @IsEnum(ReportStatus)
  status!: ReportStatus; 

  @ApiProperty({ description: 'Resolution details', required: false })
  @IsOptional()
  @IsString()
  resolution?: string;
}
