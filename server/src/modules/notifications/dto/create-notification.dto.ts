import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationType, NotificationPriority } from '@prisma/client';

export class CreateNotificationDto {
  @ApiProperty({ description: 'User ID to send notification to' })
  @IsString()
  userId!: string; 

  @ApiProperty({ enum: NotificationType, description: 'Type of notification' })
  @IsEnum(NotificationType)
  type!: NotificationType; 

  @ApiProperty({
    enum: NotificationPriority,
    description: 'Priority level',
    default: 'MEDIUM',
  })
  @IsEnum(NotificationPriority)
  priority: NotificationPriority = NotificationPriority.MEDIUM;

  @ApiProperty({ description: 'Notification title' })
  @IsString()
  title!: string; 

  @ApiProperty({ description: 'Notification message' })
  @IsString()
  message!: string; 

  @ApiProperty({ description: 'Additional structured data', required: false })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @ApiProperty({ description: 'Deep link URL', required: false })
  @IsOptional()
  @IsString()
  actionUrl?: string;

  @ApiProperty({ description: 'Action button label', required: false })
  @IsOptional()
  @IsString()
  actionLabel?: string;

  @ApiProperty({
    description: 'Schedule notification for specific time',
    required: false,
  })
  @IsOptional()
  scheduledFor?: Date;
}
