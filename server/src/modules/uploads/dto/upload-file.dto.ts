import { IsString, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadFileDto {
  @ApiProperty({ description: 'User ID uploading the file' })
  @IsString()
  userId!: string; 

  @ApiProperty({ description: 'Type of entity (donation, user, claim, etc.)' })
  @IsString()
  entityType!: string; 

  @ApiProperty({ description: 'ID of the entity' })
  @IsString()
  entityId!: string; 

  @ApiProperty({
    description: 'Type of file',
    enum: ['image', 'document', 'video', 'audio'],
    example: 'image',
  })
  @IsString()
  @IsIn(['image', 'document', 'video', 'audio'])
  fileType!: string; 

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  @IsString()
  metadata?: string;
}
