import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsArray } from 'class-validator';
import { UserRole } from '@prisma/client';

export enum NotificationType {
  INFO = 'info',
  WARNING = 'warning',
  SUCCESS = 'success',
  ERROR = 'error',
}

export class BroadcastNotificationDto {
  @ApiProperty()
  @IsString()
  title!: string; 

  @ApiProperty()
  @IsString()
  message!: string; 

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type!: NotificationType; 

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  targetRole?: UserRole;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetUsers?: string[];
}

export class SystemStatsDto {
  @ApiProperty()
  databaseSize!: string; 

  @ApiProperty()
  storageUsed!: string; 

  @ApiProperty()
  apiCallsToday!: number; 

  @ApiProperty()
  activeSessions!: number; 

  @ApiProperty()
  serverUptime!: string; 
}
