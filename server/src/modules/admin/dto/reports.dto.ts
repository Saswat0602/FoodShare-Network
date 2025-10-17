import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ReportType, ReportStatus } from '@prisma/client';

export class ReportsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({ enum: ReportType })
  @IsOptional()
  @IsEnum(ReportType)
  type?: ReportType;

  @ApiPropertyOptional({ enum: ReportStatus })
  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;
}

export class UpdateReportStatusDto {
  @ApiProperty({ enum: ReportStatus })
  @IsEnum(ReportStatus)
  status!: ReportStatus; 

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolution?: string;
}

export class AdminReportDto {
  @ApiProperty()
  id!: string; 

  @ApiProperty({ enum: ReportType })
  type!: ReportType; 

  @ApiProperty({ enum: ReportStatus })
  status!: ReportStatus; 

  @ApiProperty()
  reporterName!: string; 

  @ApiProperty()
  reportedUserName!: string; 

  @ApiProperty()
  description!: string; 

  @ApiProperty()
  createdAt!: Date; 

  @ApiPropertyOptional()
  resolvedAt?: Date;

  @ApiPropertyOptional()
  resolution?: string;
}

export class ReportsManagementResponseDto {
  @ApiProperty({ type: [AdminReportDto] })
  reports!: AdminReportDto[]; 

  @ApiProperty()
  total!: number; 

  @ApiProperty()
  page!: number; 

  @ApiProperty()
  limit!: number; 

  @ApiProperty()
  totalPages!: number; 
}
